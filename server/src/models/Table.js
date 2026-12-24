import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    tableNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 9999,
    },
    qrTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.qrTokenHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Table = mongoose.model('Table', tableSchema);
