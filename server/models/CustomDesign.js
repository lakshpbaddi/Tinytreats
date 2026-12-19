import mongoose from 'mongoose';

const customDesignSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  selections: {
    giftType: { type: String, required: true },
    flowers: { type: [String], default: [] },
    style: { type: String, required: true },
    primaryColor: { type: String, required: true },
    secondaryColor: { type: String, required: true },
    wrapping: { type: String, required: true },
    extras: { type: [String], default: [] },
  },
  note: { type: String, default: '', maxlength: 300 },
  estimate: { type: Number, required: true, min: 0, max: 10000 },
}, { timestamps: true });

export default mongoose.models.CustomDesign || mongoose.model('CustomDesign', customDesignSchema);
