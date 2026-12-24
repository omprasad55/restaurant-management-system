import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'PREPARING',
  'READY',
  'SERVED',
  'CANCELLED',
];

const selectedOptionSnapshotSchema = new mongoose.Schema(
  {
    groupName: { type: String, required: true },
    choiceName: { type: String, required: true },
    priceDelta: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true,
    },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    selectedOptions: { type: [selectedOptionSnapshotSchema], default: [] },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    trackingTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    idempotencyKey: {
      type: String,
      default: null,
      sparse: true,
      select: false,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    tableLabelSnapshot: {
      type: String,
      required: true,
    },
    customer: {
      name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
      note: { type: String, default: '', trim: true, maxlength: 300 },
    },
    items: {
      type: [orderItemSnapshotSchema],
      required: true,
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'Order must contain at least one item.',
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'INR' },
    paymentMethod: {
      type: String,
      enum: ['PAY_AT_COUNTER'],
      default: 'PAY_AT_COUNTER',
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'PAID'],
      default: 'UNPAID',
      required: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'PENDING',
      required: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.trackingTokenHash;
        delete ret.idempotencyKey;
        delete ret.__v;
        return ret;
      },
    },
  }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ table: 1, createdAt: -1 });
orderSchema.index({ idempotencyKey: 1, table: 1 }, { unique: true, sparse: true });

export const Order = mongoose.model('Order', orderSchema);
