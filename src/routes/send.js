import express from 'express';
import { auth } from '../middleware/auth.js';
import { createTransport } from '../services/mailer.js';
import { renderTemplate } from '../services/template.service.js';
import Tenant from '../models/Tenant.js';
import AuditLog from '../models/AuditLog.js';
import { tenantRateLimiter } from '../middleware/rateLimit.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', auth, tenantRateLimiter, upload.array('files'), async (req, res) => {
  try {
    const { to, templateName, data } = req.body;

    if (!to || !templateName || !data) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    // Render template for this tenant
    const parsedData = typeof data === 'string' ? JSON.parse(data) : data;

    const { html, subject, templateId } = await renderTemplate(
      req.tenant._id,
      templateName,
      parsedData
    );

    // Enforce tenant quota using atomic update when possible
    const now = new Date();
    const tenantDoc = await Tenant.findById(req.tenant._id);
    if (!tenantDoc) return res.status(403).json({ error: 'Tenant not found' });

    // reset daily count if lastSent older than 24 hours
    const DAY = 24 * 60 * 60 * 1000;
    if (!tenantDoc.sentCount.lastSent || (now - tenantDoc.sentCount.lastSent) > DAY) {
      tenantDoc.sentCount.day = 0;
      tenantDoc.sentCount.lastSent = now;
    }

    if (tenantDoc.sentCount.day >= (tenantDoc.quota || 1000)) {
      return res.status(429).json({ error: 'Tenant quota exceeded' });
    }

    // increment counters
    tenantDoc.sentCount.day = (tenantDoc.sentCount.day || 0) + 1;
    tenantDoc.sentCount.month = (tenantDoc.sentCount.month || 0) + 1;
    tenantDoc.sentCount.lastSent = now;
    await tenantDoc.save();

    const transporter = createTransport(req.tenant.smtp);

    const attachments = req.files?.map(file => ({
      filename: file.originalname,
      content: file.buffer,
    }));

    try {
      const info = await transporter.sendMail({
        from: req.tenant.fromEmail,
        to,
        subject,
        html,
        attachments,
      });

      // Log success
      await AuditLog.create({
        tenantId: req.tenant._id,
        templateId,
        to,
        subject,
        status: 'sent',
        sentAt: new Date(),
      });

      res.json({ success: true, messageId: info.messageId });
    } catch (sendErr) {
      // Log failure
      await AuditLog.create({
        tenantId: req.tenant._id,
        templateId,
        to,
        subject,
        status: 'failed',
        error: sendErr.message,
        sentAt: new Date(),
      });

      console.error(sendErr);
      res.status(500).json({ error: 'Failed to send email' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
