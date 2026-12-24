import { Router } from 'express';
import { createStaff, listStaff, updateStaff } from '../controllers/staff.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import { createStaffSchema, updateStaffSchema } from '../validators/auth.schemas.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', listStaff);
router.post('/', validate({ body: createStaffSchema }), createStaff);
router.patch(
  '/:userId',
  validate({ params: idParamSchema('userId'), body: updateStaffSchema }),
  updateStaff
);

export default router;
