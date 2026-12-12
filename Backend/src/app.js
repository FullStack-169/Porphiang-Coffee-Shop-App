import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { createCoffeeStore } from './coffee-store.js';
import { createOrderListStore, createOrderStore } from './order-list-store.js';
import { HttpError, sendProblem } from './http/errors.js';
import { productsRouter } from './routes/products.js';
import { ordersRouter } from './routes/orders.js';

export function createApp() {
  const productStore = createCoffeeStore();
  const orderListStore = createOrderListStore();
  const orderStore = createOrderStore();

  const app = express();
  app.disable('x-powered-by');

  // Request ID first, so even CORS/parse errors carry one
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.set('X-Request-Id', res.locals.requestId);
    next();
  });

  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:3000').split(',');
  app.use(cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  }));

  app.use(express.json({ limit: '100kb' })); // strict:false isn't needed
  app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'coffee-shop-app' }));
  app.use('/api/products', productsRouter(productStore));
  app.use('/api/orders', ordersRouter({ orderListStore, orderStore, productStore }));

  app.use((_req, res) => sendProblem(res, 404, 'Endpoint not found'));
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) return sendProblem(res, error.status, error.message);
    if (error.type === 'entity.parse.failed') return sendProblem(res, 400, 'Invalid JSON');
    if (error.type === 'entity.too.large') return sendProblem(res, 413, 'Request body too large');
    if (error.code === 11000) return sendProblem(res, 409, 'product name already exists');
    console.error(error.stack);
    return sendProblem(res, 500, 'Internal server error');
  });
  return app;
}