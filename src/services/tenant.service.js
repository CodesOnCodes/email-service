import Tenant from '../models/Tenant.js';
import { generateApiKey } from '../utils/apiKey.js';

export async function findByApiKey(apiKey) {
  return Tenant.findOne({ apiKey, active: true }).exec();
}

export async function createTenant(data) {
  const t = new Tenant({ ...data, apiKey: generateApiKey() });
  return t.save();
}

export async function rotateApiKey(tenantId) {
  const apiKey = generateApiKey();
  return Tenant.findByIdAndUpdate(tenantId, { apiKey }, { new: true }).lean();
}
