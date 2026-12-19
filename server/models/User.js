import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, required: true, trim: true, minlength: 7, maxlength: 24 },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', userSchema);
