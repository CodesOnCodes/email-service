import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    subject: { type: String, required: true },
    html: { type: String, required: true },
    variables: [String],
    active: { type: Boolean, default: true },
    previousVersions: [
      {
        html: String,
        subject: String,
        variables: [String],
        updatedAt: Date,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Template', templateSchema);
