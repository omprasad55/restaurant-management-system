import { Router } from 'express';
import {
  archiveMenuItem,
  createMenuItem,
  getMenuItem,
  listMenuItems,
  toggleAvailability,
  updateMenuItem,
} from '../controllers/menu.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import {
  availabilitySchema,
  createMenuItemSchema,
  menuQuerySchema,
  updateMenuItemSchema,
} from '../validators/menu.schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'STAFF'), validate({ query: menuQuerySchema }), listMenuItems);
router.get(
  '/:itemId',
  authorize('ADMIN', 'STAFF'),
  validate({ params: idParamSchema('itemId') }),
  getMenuItem
);
router.post('/', authorize('ADMIN'), validate({ body: createMenuItemSchema }), createMenuItem);
router.patch(
  '/:itemId',
  authorize('ADMIN'),
  validate({ params: idParamSchema('itemId'), body: updateMenuItemSchema }),
  updateMenuItem
);
router.patch(
  '/:itemId/availability',
  authorize('ADMIN', 'STAFF'),
  validate({ params: idParamSchema('itemId'), body: availabilitySchema }),
  toggleAvailability
);
router.delete(
  '/:itemId',
  authorize('ADMIN'),
  validate({ params: idParamSchema('itemId') }),
  archiveMenuItem
);

export default router;
