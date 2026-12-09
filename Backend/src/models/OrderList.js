import mongoose from 'mongoose';

const orderListSchema = new mongoose.Schema({
    orderListId: { type: String, required: true },
    customer_name: { type: String, required: true, trim: true },
}, { timestamps: true, bufferCommands: false });
orderListSchema.index({ productId: 1 }, { unique: true });
export const OrderList = mongoose.model('OrderList', orderListSchema);
