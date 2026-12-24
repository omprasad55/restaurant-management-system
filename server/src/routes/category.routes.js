import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../controllers/category.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import { createCategorySchema, updateCategorySchema } from '../validators/menu.schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'STAFF'), listCategories);
router.post('/', authorize('ADMIN'), validate({ body: createCategorySchema }), createCategory);
router.patch(
  '/:categoryId',
  authorize('ADMIN'),
  validate({ params: idParamSchema('categoryId'), body: updateCategorySchema }),
  updateCategory
);
router.delete(
  '/:categoryId',
  authorize('ADMIN'),
  validate({ params: idParamSchema('categoryId') }),
  deleteCategory
);

export default router;
