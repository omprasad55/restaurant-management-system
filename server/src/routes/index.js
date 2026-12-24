import { Router } from 'express';
import authRoutes from './auth.routes.js';
import publicRoutes from './public.routes.js';
import categoryRoutes from './category.routes.js';
import menuRoutes from './menu.routes.js';
import tableRoutes from './table.routes.js';
import orderRoutes from './order.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import staffRoutes from './staff.routes.js';
import { sendSuccess } from '../utils/response.js';
import { isDBConnected } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, {
    message: 'TableBite API is running.',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: {
        configured: Boolean(env.mongoUri),
        connected: isDBConnected(),
      },
    },
  });
});

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/admin/dashboard', dashboardRoutes);
router.use('/admin/categories', categoryRoutes);
router.use('/admin/menu', menuRoutes);
router.use('/admin/tables', tableRoutes);
router.use('/admin/orders', orderRoutes);
router.use('/admin/staff', staffRoutes);

export default router;
