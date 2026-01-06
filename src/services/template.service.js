import Template from '../models/Template.js';
import Tenant from '../models/Tenant.js';

/**
 * Render template for a specific tenant
 */
export async function renderTemplate(tenantId, templateName, data = {}) {
  const template = await Template.findOne({
    tenantId,
    name: templateName,
    active: true,
  }).lean();

  if (!template) throw new Error('Template not found');

  // merge tenant branding into data
  const tenant = await Tenant.findById(tenantId).lean();
  const branding = tenant?.branding || {};
  const mergedData = { ...branding, ...data };

  // validate required variables
  if (Array.isArray(template.variables) && template.variables.length) {
    for (const variable of template.variables) {
      if (!(variable in mergedData)) {
        throw new Error(`Missing variable: ${variable}`);
      }
    }
  }

  let html = template.html;

  // Replace placeholders from mergedData
  for (const key in mergedData) {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    html = html.replace(regex, mergedData[key]);
  }

  return {
    html,
    subject: template.subject,
    templateId: template._id,
  };
}
