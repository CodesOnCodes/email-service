import { connectDB } from '../config/db.js';
import { createTenant } from '../services/tenant.service.js';
import Template from '../models/Template.js';
import Tenant from '../models/Tenant.js';

async function run() {
  await connectDB();

  const names = ['Demo Company A', 'Demo Company B'];

  // Clean previous demo tenants if any
  await Tenant.deleteMany({ companyName: { $in: names } });

  // Create tenants
  const tenantA = await createTenant({
    companyName: names[0],
    fromEmail: 'Demo A <demo-a@example.com>',
    smtp: { host: 'smtp.example.com', port: 587, user: 'demo-a@example.com', pass: 'password' },
  });

  const tenantB = await createTenant({
    companyName: names[1],
    fromEmail: 'Demo B <demo-b@example.com>',
    smtp: { host: 'smtp.example.com', port: 587, user: 'demo-b@example.com', pass: 'password' },
  });

  // Create templates for each tenant
  const t1 = await Template.create({
    tenantId: tenantA._id,
    name: 'contact',
    subject: 'Hello {{name}} from Demo A',
    html: '<h1>Hello {{name}}</h1><p>Message from Demo A</p><img src="{{logoUrl}}" />',
    variables: ['name', 'logoUrl'],
  });

  const t2 = await Template.create({
    tenantId: tenantB._id,
    name: 'contact',
    subject: 'Hello {{name}} from Demo B',
    html: '<h1>Hello {{name}}</h1><p>Message from Demo B</p><img src="{{logoUrl}}" />',
    variables: ['name', 'logoUrl'],
  });

  console.log('Seed complete');
  console.log('Tenant A:', { id: tenantA._id.toString(), apiKey: tenantA.apiKey });
  console.log('Template A id:', t1._id.toString());
  console.log('Tenant B:', { id: tenantB._id.toString(), apiKey: tenantB.apiKey });
  console.log('Template B id:', t2._id.toString());

  process.exit(0);
}

run().catch(err => {
  console.error('Seed error', err);
  process.exit(1);
});
