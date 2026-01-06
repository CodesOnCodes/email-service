import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Template' },
  to: String,
  subject: String,
  status: { type: String, enum: ['sent', 'failed'], default: 'sent' },
  error: String,
  sentAt: { type: Date, default: Date.now },
});

export default mongoose.model('AuditLog', auditSchema);
