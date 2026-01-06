import express from 'express';
import Tenant from '../models/Tenant.js';
import { generateApiKey } from '../utils/apiKey.js';
import { findByApiKey } from '../services/tenant.service.js';
import { authAdmin } from '../middleware/auth.js';

const router = express.Router();

// CREATE TENANT (admin-only in production)
router.post('/', authAdmin, async (req, res) => {
  try {
    const { companyName, fromEmail, smtp } = req.body;

    if (!companyName || !fromEmail || !smtp) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const apiKey = generateApiKey();

    const tenant = await Tenant.create({
      companyName,
      apiKey,
      fromEmail,
      smtp,
    });

    // Show the API key only once
    res.status(201).json({ tenantId: tenant._id, apiKey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create tenant' });
  }
});

// ROTATE API KEY (admin-only)
router.post('/:id/rotate-key', authAdmin, async (req, res) => {
  try {
    const apiKey = generateApiKey();
    const tenant = await Tenant.findByIdAndUpdate(req.params.id, { apiKey }, { new: true }).lean();
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ apiKey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to rotate key' });
  }
});

// ENABLE / DISABLE TENANT (admin-only)
router.patch('/:id/enable', authAdmin, async (req, res) => {
  try {
    const { active } = req.body;
    const tenant = await Tenant.findByIdAndUpdate(req.params.id, { active }, { new: true }).lean();
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ success: true, tenant });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update tenant' });
  }
});

// UPDATE SMTP CREDENTIALS (admin-only)
router.patch('/:id/update-smtp', authAdmin, async (req, res) => {
  try {
    const { smtp } = req.body;
    const tenant = await Tenant.findByIdAndUpdate(req.params.id, { smtp }, { new: true }).lean();
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ success: true, tenant });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update SMTP' });
  }
});

// REGENERATE API KEY (admin-only)
router.post('/:id/regenerate-key', authAdmin, async (req, res) => {
  try {
    const apiKey = generateApiKey();
    const tenant = await Tenant.findByIdAndUpdate(req.params.id, { apiKey }, { new: true }).lean();
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ success: true, apiKey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to regenerate key' });
  }
});

export default router;
