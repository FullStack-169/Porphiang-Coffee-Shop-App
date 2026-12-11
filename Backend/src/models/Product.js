import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, unique: true },
    thaiName: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['beverage', 'bakery'] },
    price: { type: String, required: true, trim: true },
}, { timestamps: true, bufferCommands: false });
export const Product = mongoose.model('Product', productSchema);
