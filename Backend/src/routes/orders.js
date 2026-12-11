import { Router } from 'express';
import { asyncHandler, HttpError } from '../http/errors.js';
import { parseListQuery, parseOrder, parseOrderList, isObjectId } from '../http/validation.js';

export function ordersRouter({ orderListStore, orderStore }) {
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
        const orderList = await orderListStore.insert(parseOrderList(req.body).customerName);
        res.status(201)
            .location(`/api/orders/${orderList.id}`)
            .json({ data: orderList });
    }));

    router.get('/:orderListId/items', asyncHandler(async (req, res) => {
        if (!await orderListStore.find(req.params.orderListId)) {
            throw new HttpError(404, 'order list not found');
        }
        const data = await orderStore.list(req.params.orderListId);
        res.json({ data });
    }));

    router.post('/:orderListId/items', asyncHandler(async (req, res) => {
        if (!await orderListStore.find(req.params.orderListId)) {
            throw new HttpError(404, 'order list not found');
        }
        const order = await orderStore.insert({
            orderList: req.params.orderListId,
            ...parseOrder(req.body),
        });
        res.status(201)
            .location(`/api/orders/items/${order.id}`)
            .json({ data: order });
    }));

    router.get('/items/:orderId', asyncHandler(async (req, res) => {
        const order = await orderStore.find(req.params.id);
        if (!order) throw new HttpError(404, 'order not found');
        res.json({ data: order });
    }));

    router.patch('/items/:orderId', asyncHandler(async (req, res) => {
        const order = await orderStore.update(req.params.id, parseOrder(req.body, { partial: true }));
        if (!order) throw new HttpError(404, 'order not found');
        res.json({ data: order });
    }));

    return router;
}

