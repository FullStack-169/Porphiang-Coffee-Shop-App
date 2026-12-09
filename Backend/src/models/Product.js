import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    thaiName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['beverage', 'bakery'] },
    price: { type: String, required: true, trim: true },
}, { timestamps: true, bufferCommands: false });
productSchema.index({ productId: 1 }, { unique: true });
export const Product = mongoose.model('Product', productSchema);
