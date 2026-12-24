import mongoose from 'mongoose';

const optionChoiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    priceDelta: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: false }
);

const optionGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    required: { type: Boolean, default: false },
    choices: {
      type: [optionChoiceSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'Option group must have at least one choice.',
      },
    },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator: (v) => Number.isFinite(v) && v > 0,
        message: 'Price must be a finite positive number.',
      },
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    prepTimeMinutes: {
      type: Number,
      default: null,
      min: 1,
      max: 240,
    },
    optionGroups: {
      type: [optionGroupSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

menuItemSchema.index({ category: 1, isActive: 1, isAvailable: 1 });
menuItemSchema.index({ name: 'text' });

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
