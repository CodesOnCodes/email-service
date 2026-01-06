import Tenant from '../models/Tenant.js';

export async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing API key' });
    }

    const apiKey = header.split(' ')[1];

    const tenant = await Tenant.findOne({ apiKey, active: true }).lean();

    if (!tenant) {
      return res.status(403).json({ error: 'Invalid or disabled API key' });
    }

    // Tenant identity MUST come from middleware only
    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
}

// Simple admin auth: expects `x-admin-key` header matching ADMIN_API_KEY env var
export function authAdmin(req, res, next) {
  try {
    const adminKey = process.env.ADMIN_API_KEY;
    if (!adminKey) return res.status(500).json({ error: 'Admin key not configured' });

    const provided = req.headers['x-admin-key'];
    if (!provided || provided !== adminKey) {
      return res.status(403).json({ error: 'Admin authorization required' });
    }

    next();
  } catch (err) {
    next(err);
  }
}
