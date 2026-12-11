import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    orderList: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'OrderList',
        required: true
    },
    product: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Product',
        required: true
    },
    price: { type: Number, required: true, min: 0 },
    quantity: {type: Number, required: true, min: 1},
    total: { type: Number, required: true, min: 0 }
}, { timestamps: true, bufferCommands: false });
export const Order = mongoose.model('Order', orderSchema);
