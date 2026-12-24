import { Router } from 'express';
import {
  changeOrderStatus,
  changePaymentStatus,
  getOrder,
  listOrders,
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import {
  orderListQuerySchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from '../validators/order.schemas.js';

const router = Router();

router.use(authenticate, authorize('ADMIN', 'STAFF'));

router.get('/', validate({ query: orderListQuerySchema }), listOrders);
router.get('/:orderId', validate({ params: idParamSchema('orderId') }), getOrder);
router.patch(
  '/:orderId/status',
  validate({ params: idParamSchema('orderId'), body: updateOrderStatusSchema }),
  changeOrderStatus
);
router.patch(
  '/:orderId/payment-status',
  validate({ params: idParamSchema('orderId'), body: updatePaymentStatusSchema }),
  changePaymentStatus
);

export default router;
