import { connectDB } from '../config/db.js';
import Tenant from '../models/Tenant.js';
import Template from '../models/Template.js';
import { renderTemplate } from '../services/template.service.js';
import { createTransport } from '../services/mailer.js';
import nodemailer from 'nodemailer';

async function sendForTenant(tenant, templateName, data, to) {
  const { html, subject } = await renderTemplate(tenant._id, templateName, data);
  const transporter = createTransport(tenant.smtp);
  const info = await transporter.sendMail({
    from: tenant.fromEmail,
    to,
    subject,
    html,
  });

  // Show preview URL when using Ethereal
  const preview = nodemailer.getTestMessageUrl(info);
  console.log(`Sent for tenant ${tenant.companyName}. messageId=${info.messageId}`);
  if (preview) console.log('Preview URL:', preview);
}

async function run() {
  await connectDB();

  const tenants = await Tenant.find({ companyName: /Demo Gmail \(Ethereal\)/ }).lean();
  if (!tenants.length) {
    console.error('No demo tenants found. Run seed_demo first.');
    process.exit(1);
  }

  for (const t of tenants) {
    await sendForTenant(t, 'contact', { name: 'Ama', message: `Hello from ${t.companyName}` }, 'recipient@example.com');
  }

  process.exit(0);
}

run().catch(err => {
  console.error('Demo send error', err);
  process.exit(1);
});
