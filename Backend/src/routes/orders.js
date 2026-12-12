import { Router } from 'express';
import { asyncHandler, HttpError } from '../http/errors.js';
import { parseCreateOrder, parseListQuery, parseOrder, isObjectId } from '../http/validation.js';

export function ordersRouter({ orderListStore, orderStore, productStore }) {
    const router = Router();

    router.param('orderListId', (_req, _res, next, id) =>
        isObjectId(id) ? next() : next(new HttpError(422, 'Invalid order list id')));

    router.param('orderId', (_req, _res, next, id) =>
        isObjectId(id) ? next() : next(new HttpError(422, 'Invalid order id')));

    router.get('/', asyncHandler(async (req, res) => {
        const query = parseListQuery(req.query);
        const data = await orderListStore.list(query);
        res.json({ data, pagination: query });
    }));

    router.post('/', asyncHandler(async (req, res) => {
        const command = parseCreateOrder(req.body);
        const products = await Promise.all(command.orders.map(order => productStore.findById(order.product)));
        const missingProduct = command.orders.find((_order, index) => !products[index]);
        if (missingProduct) {
            throw new HttpError(404, `product not found: ${missingProduct.product}`);
        }

        const orderList = await orderListStore.insert(command.customerName);
        try {
            const orders = await orderStore.insertMany(command.orders.map((order, index) => {
                const price = products[index].price;
                return {
                    orderList: orderList.id,
                    product: order.product,
                    price,
                    quantity: order.quantity,
                };
            }));
            res.status(201)
                .location(`/api/orders/${orderList.id}`)
                .json({ data: { ...orderList, orders } });
        } catch (error) {
            await orderStore.removeByOrderList(orderList.id);
            await orderListStore.remove(orderList.id);
            throw error;
        }
    }));

    router.get('/:orderListId', asyncHandler(async (req, res) => {
        const orderList = await orderListStore.find(req.params.orderListId);
        if (!orderList) throw new HttpError(404, 'order list not found');

        const orders = await orderStore.list(req.params.orderListId);
        res.json({ data: { ...orderList, orders } });
    }));

    router.get('/items/:orderId', asyncHandler(async (req, res) => {
        const order = await orderStore.find(req.params.orderId);
        if (!order) throw new HttpError(404, 'order not found');
        res.json({ data: order });
    }));

    return router;
}

