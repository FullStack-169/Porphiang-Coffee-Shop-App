import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    orderListId: { type: String, required: true },
    productId: { type: String, required: true, trim: true },
    quantity: {type: Number, required: true}
}, { timestamps: true, bufferCommands: false });
orderSchema.index({ productId: 1 }, { unique: true });
export const Book = mongoose.model('OrderList', orderSchema);
