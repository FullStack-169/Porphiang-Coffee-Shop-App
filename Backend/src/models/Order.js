import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    orderListId: { type: String, required: true },
    product: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {type: Number, required: true}
}, { timestamps: true, bufferCommands: false });
orderSchema.index({ productId: 1 }, { unique: true });
export const Book = mongoose.model('OrderList', orderSchema);
