import { HttpError } from './errors.js';

export const categories = ['beverage', 'bakery'];

export function isText(text) {
    return typeof text === 'string' && text.trim() !== '';
}

export function isNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function isObjectId(value) {
    return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

export function parseProduct(body, { partial = false } = {}) {
    const bad = () => new HttpError(422, 'Invalid product fields');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad();

    const rules = {
        name: isText,
        thaiName: isText,
        description: isText,
        category: v => isText(v) && categories.includes(v.trim()),
        price: isNumber, 
    };

    const keys = Object.keys(body);
    if (!keys.length || keys.some(k => !(k in rules))) throw bad();
    if (!partial && Object.keys(rules).some(k => !keys.includes(k))) throw bad();

    const out = {};
    for (const k of keys) {
        if (!rules[k](body[k])) throw bad();
        out[k] = typeof body[k] === 'string' ? body[k].trim() : body[k];
    }
    return out;
}

export function parseListQuery(query) {
    const { limit = '20', offset = '0', search = '', filterCategory } = query;
    const strings = [limit, offset, search, filterCategory ?? ''];
    if (!strings.every(v => typeof v === 'string'))
        throw new HttpError(422, 'Query parameters must be strings');
    if (!/^\d+$/.test(limit) || !/^\d+$/.test(offset))
        throw new HttpError(422, 'limit and offset must be integers');

    const take = Number(limit), skip = Number(offset);
    if (take < 1 || take > 100 || !Number.isSafeInteger(skip))
        throw new HttpError(422, 'limit must be 1..100 and offset must be >= 0');
    const filterCategories = filterCategory?.split(',');
    if (filterCategories?.some(category => !categories.includes(category)))
        throw new HttpError(422, 'Unknown category');

    return { limit: take, offset: skip, search: search.trim(), filterCategory: filterCategories };
}

export function parseOrderList(body) {
    const bad = () => new HttpError(422, 'Invalid order list fields');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad();

    const keys = Object.keys(body);
    if (keys.length !== 1 || keys[0] !== 'customerName' || !isText(body.customerName)) throw bad();

    return { customerName: body.customerName.trim() };
}

export function parseCreateOrder(body) {
    const bad = () => new HttpError(422, 'Invalid order fields');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad();

    const keys = Object.keys(body);
    if (keys.length !== 2 || !keys.includes('customerName') || !keys.includes('orders')) {
        throw bad();
    }
    if (!isText(body.customerName) || !Array.isArray(body.orders) || !body.orders.length) {
        throw bad();
    }

    return {
        customerName: body.customerName.trim(),
        orders: body.orders.map(order => parseOrder(order)),
    };
}

export function parseOrder(body, { partial = false } = {}) {
    const bad = () => new HttpError(422, 'Invalid order fields');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad();

    const rules = {
        product: isObjectId,
        quantity: v => isNumber(v) && Number.isInteger(v) && v > 0,
    };
    const keys = Object.keys(body);
    if (!keys.length || keys.some(key => !(key in rules))) throw bad();
    if (!partial && Object.keys(rules).some(key => !keys.includes(key))) throw bad();

    const out = {};
    for (const key of keys) {
        if (!rules[key](body[key])) throw bad();
        out[key] = body[key];
    }
    return out;
}

