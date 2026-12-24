import { Order } from '../models/Order.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { getDayBoundsInTimezone } from '../utils/dateRange.js';
import { fromMinorUnits, toMinorUnits } from '../services/pricing.service.js';

export const getDashboardSummary = asyncHandler(async (_req, res) => {
  const { date, start, end } = getDayBoundsInTimezone(null, env.restaurant.timezone);

  const [todayOrdersCount, activeOrdersCount, completedTodayAgg, recentOrders] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: start, $lte: end } }),
    Order.countDocuments({ status: { $in: ['PENDING', 'ACCEPTED', 'PREPARING', 'READY'] } }),
    Order.aggregate([
      {
        $match: {
          status: 'SERVED',
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          salesTotal: { $sum: '$total' },
        },
      },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select('orderNumber tableLabelSnapshot customer.name total currency status paymentStatus createdAt'),
  ]);

  const completedTodayCount = completedTodayAgg[0]?.count || 0;
  const salesTodayRaw = completedTodayAgg[0]?.salesTotal || 0;
  const salesToday = fromMinorUnits(toMinorUnits(salesTodayRaw));

  return sendSuccess(res, {
    message: 'Dashboard summary fetched.',
    data: {
      date,
      timezone: env.restaurant.timezone,
      currency: env.restaurant.currency,
      metrics: {
        ordersToday: todayOrdersCount,
        activeOrders: activeOrdersCount,
        completedToday: completedTodayCount,
        salesToday,
      },
      recentOrders,
    },
  });
});
