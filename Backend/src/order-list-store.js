import { OrderList } from './models/OrderList.js';
import { Order } from './models/Order.js';
import { toApiProduct } from './coffee-store.js';

// Send an explicit public shape, not Mongoose's internal fields.
export function toApiOrderList(document) {
    return {
        id: String(document._id),
        customerName: document.customerName,
        createdAt: document.createdAt,
    };
}

// Send an explicit public shape, not Mongoose's internal fields.
export function toApiOrder(document) {
    return {
        id: String(document._id),
        orderList: String(document.orderList),
        product: document.product ? toApiProduct(document.product) : null,
        price: Number(document.price),
        quantity: Number(document.quantity),
    };
}

export function createOrderListStore() {
    return {
        async list({ limit, offset, search = "" }) {
            const documents = await OrderList.find({
                customerName: { $regex: search, $options: 'i' },
            }).sort({ _id: -1 }).skip(offset).limit(limit);
            return documents.map(toApiOrderList);
        },
        async find(_id) {
            const document = await OrderList.findById(_id);
            return document ? toApiOrderList(document) : null;
        },
        async remove(_id) {
            const document = await OrderList.findByIdAndDelete(_id);
            return document !== null;
        },
        async insert(customerName) {
            const document = await OrderList.create({ customerName });
            return toApiOrderList(document);
        },
    };
}

export function createOrderStore() {
    return {
        async list(orderListId) {
            const documents = await Order.find({ orderList: orderListId })
                .populate('product') // replaces a stored ObjectId reference with the actual document
                .sort({ _id: 1 });
            return documents.map(toApiOrder);
        },
        async find(_id) {
            const document = await Order.findById(_id).populate('product');
            return document ? toApiOrder(document) : null;
        },
        async insert(command) {
            const created = await Order.create({ ...command });
            const document = await created.populate('product');
            return toApiOrder(document);
        },
        async insertMany(commands) {
            const created = await Order.insertMany(commands);
            const documents = await Order.find({ _id: { $in: created.map(document => document._id) } })
                .populate('product')
                .sort({ _id: 1 });
            return documents.map(toApiOrder);
        },
        async removeByOrderList(orderListId) {
            await Order.deleteMany({ orderList: orderListId });
        },
    };
}