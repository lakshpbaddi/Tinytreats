import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: String, required: true, maxlength: 80 },
}, { timestamps: true });

wishlistItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

export default mongoose.models.WishlistItem || mongoose.model('WishlistItem', wishlistItemSchema);
