import { Router } from 'express';
import { asyncHandler, HttpError } from '../http/errors.js';
import { parseProduct, parseListQuery, isText } from '../http/validation.js';

export function productsRouter(store) {
    const router = Router();

    router.param('name', (_req, _res, next, name) =>
        isText(name) ? next() : next(new HttpError(422, 'name must not be empty')));

    router.get('/', asyncHandler(async (req, res) => {
        const query = parseListQuery(req.query);
        const data = await store.list(query);
        res.json({ data, pagination: query });
    }));

    router.post('/', asyncHandler(async (req, res) => {
        const product = await store.insert(parseProduct(req.body));
        res.status(201)
            .location(`/api/products/${encodeURIComponent(product.name)}`)
            .json({ data: product });
    }));

    router.get('/:name', asyncHandler(async (req, res) => {
        const product = await store.find(req.params.name);
        if (!product) throw new HttpError(404, 'product not found');
        res.json({ data: product });
    }));

    router.patch('/:name', asyncHandler(async (req, res) => {
        const product = await store.update(req.params.name, parseProduct(req.body, { partial: true }));
        if (!product) throw new HttpError(404, 'product not found');
        res.json({ data: product });
    }));

    router.delete('/:name', asyncHandler(async (req, res) => {
        if (!await store.remove(req.params.name)) throw new HttpError(404, 'product not found');
        res.status(204).end();
    }));

    return router;
}