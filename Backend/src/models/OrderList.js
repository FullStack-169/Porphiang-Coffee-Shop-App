import mongoose from 'mongoose';

const orderListSchema = new mongoose.Schema({
    customerName: { type: String, required: true, trim: true },
}, { timestamps: true, bufferCommands: false });
export const OrderList = mongoose.model('OrderList', orderListSchema);
