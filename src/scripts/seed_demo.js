import { connectDB } from '../config/db.js';
import { createTenant } from '../services/tenant.service.js';
import Template from '../models/Template.js';
import nodemailer from 'nodemailer';

async function makeEthereal() {
  const account = await nodemailer.createTestAccount();
  return {
    host: 'smtp.ethereal.email',
    port: 587,
    user: account.user,
    pass: account.pass,
  };
}

async function run() {
  await connectDB();

  // create ethereal creds for two tenants
  const ethA = await makeEthereal();
  const ethB = await makeEthereal();

  // Clean demo tenants
  await Template.deleteMany({});

  const tenantA = await createTenant({
    companyName: 'Demo Gmail (Ethereal) A',
    fromEmail: `Demo A <${ethA.user}>`,
    smtp: {
      type: 'gmail',
      host: ethA.host,
      port: ethA.port,
      user: ethA.user,
      pass: ethA.pass,
    },
  });

  const tenantB = await createTenant({
    companyName: 'Demo Gmail (Ethereal) B',
    fromEmail: `Demo B <${ethB.user}>`,
    smtp: {
      type: 'gmail',
      host: ethB.host,
      port: ethB.port,
      user: ethB.user,
      pass: ethB.pass,
    },
  });

  const t1 = await Template.create({
    tenantId: tenantA._id,
    name: 'contact',
    subject: 'Hello {{name}} from A',
    html: '<h1>Hello {{name}}</h1><p>{{message}}</p>',
    variables: ['name', 'message'],
  });

  const t2 = await Template.create({
    tenantId: tenantB._id,
    name: 'contact',
    subject: 'Hello {{name}} from B',
    html: '<h1>Hello {{name}}</h1><p>{{message}}</p>',
    variables: ['name', 'message'],
  });

  console.log('Seed demo complete');
  console.log('Tenant A:', { id: tenantA._id.toString(), apiKey: tenantA.apiKey });
  console.log('Template A id:', t1._id.toString());
  console.log('Tenant B:', { id: tenantB._id.toString(), apiKey: tenantB.apiKey });
  console.log('Template B id:', t2._id.toString());

  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
