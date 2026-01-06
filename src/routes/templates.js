import express from 'express';
import { auth } from '../middleware/auth.js';
import Template from '../models/Template.js';
import { renderTemplate } from '../services/template.service.js';

const router = express.Router();

// CREATE TEMPLATE (tenant-scoped)
router.post('/', auth, async (req, res) => {
  try {
    const { name, subject, html, variables } = req.body;

    if (!name || !subject || !html) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const template = await Template.create({
      tenantId: req.tenant._id,
      name,
      subject,
      html,
      variables,
    });

    res.status(201).json(template);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

// GET ALL TEMPLATES FOR TENANT
router.get('/', auth, async (req, res) => {
  const templates = await Template.find({ tenantId: req.tenant._id }).lean();
  res.json(templates);
});

// GET SINGLE TEMPLATE
router.get('/:id', auth, async (req, res) => {
  const template = await Template.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  }).lean();

  if (!template) return res.status(404).json({ error: 'Template not found' });

  res.json(template);
});

// DELETE TEMPLATE
router.delete('/:id', auth, async (req, res) => {
  await Template.deleteOne({ _id: req.params.id, tenantId: req.tenant._id });
  res.json({ success: true });
});

// UPDATE TEMPLATE WITH VERSIONING
router.patch('/:id', auth, async (req, res) => {
  try {
    const { name, subject, html, variables } = req.body;

    const template = await Template.findOne({ _id: req.params.id, tenantId: req.tenant._id });
    if (!template) return res.status(404).json({ error: 'Template not found' });

    // Save previous version
    template.previousVersions = template.previousVersions || [];
    template.previousVersions.push({
      html: template.html,
      subject: template.subject,
      variables: template.variables,
      updatedAt: new Date(),
    });

    // Update fields
    template.name = name || template.name;
    template.subject = subject || template.subject;
    template.html = html || template.html;
    template.variables = variables || template.variables;

    await template.save();
    res.json({ success: true, template });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

// PREVIEW TEMPLATE WITHOUT SENDING
router.post('/:id/preview', auth, async (req, res) => {
  try {
    const template = await Template.findOne({ _id: req.params.id, tenantId: req.tenant._id }).lean();
    if (!template) return res.status(404).json({ error: 'Template not found' });

    const { data } = req.body;
    const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
    const { html, subject } = await renderTemplate(req.tenant._id, template.name, parsedData);

    res.json({ html, subject });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
