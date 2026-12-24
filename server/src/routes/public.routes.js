import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getMenuByTableToken, placeOrder, trackOrder } from '../controllers/public.controller.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema } from '../validators/order.schemas.js';

const router = Router();

const publicLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

const orderLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many orders submitted recently. Please wait a moment.' },
});

router.use(publicLimiter);

router.get('/tables/:tableToken/menu', getMenuByTableToken);
router.post('/orders', orderLimiter, validate({ body: createOrderSchema }), placeOrder);
router.get('/orders/track/:trackingToken', trackOrder);

export default router;
