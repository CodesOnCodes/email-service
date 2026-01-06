import mongoose from 'mongoose';

const smtpSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['gmail', 'sendgrid', 'mailgun'],
    required: true,
    default: 'gmail',
  },
  host: String,
  port: Number,
  user: String,
  pass: String,
  apiKey: String,
  domain: String,
});

const tenantSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    apiKey: { type: String, required: true, unique: true },
    fromEmail: { type: String, required: true },
    smtp: smtpSchema,
    // quota and sent counts for rate limiting / quotas
    quota: { type: Number, default: 1000 }, // daily quota
    sentCount: {
      day: { type: Number, default: 0 },
      month: { type: Number, default: 0 },
      lastSent: { type: Date, default: null },
    },
    branding: {
      logoUrl: String,
      primaryColor: String,
      footerText: String,
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Tenant', tenantSchema);
