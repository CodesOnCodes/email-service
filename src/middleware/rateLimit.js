import rateLimit from "express-rate-limit";

export const tenantRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // per tenant
  standardHeaders: true,
  legacyHeaders: false,

  // 🚨 VERY IMPORTANT
  keyGenerator: (req) => {
    if (!req.tenant || !req.tenant._id) {
      return "unauthenticated";
    }
    return req.tenant._id.toString();
  },

  // 🚨 DISABLE IP FALLBACK COMPLETELY
  skipFailedRequests: false,
  skipSuccessfulRequests: false,

  handler: (req, res) => {
    return res.status(429).json({
      error: "Rate limit exceeded for this tenant"
    });
  }
});
