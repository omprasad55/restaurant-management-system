import { Router } from 'express';
import {
  createTable,
  listTables,
  regenerateQr,
  setTableActive,
  updateTable,
} from '../controllers/table.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import {
  createTableSchema,
  tableActiveSchema,
  updateTableSchema,
} from '../validators/table.schemas.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', listTables);
router.post('/', validate({ body: createTableSchema }), createTable);
router.patch(
  '/:tableId',
  validate({ params: idParamSchema('tableId'), body: updateTableSchema }),
  updateTable
);
router.patch(
  '/:tableId/active',
  validate({ params: idParamSchema('tableId'), body: tableActiveSchema }),
  setTableActive
);
router.post(
  '/:tableId/regenerate-qr',
  validate({ params: idParamSchema('tableId') }),
  regenerateQr
);

export default router;
