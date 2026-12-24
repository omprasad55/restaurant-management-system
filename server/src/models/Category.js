import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      select: false,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
      max: 9999,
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
        delete ret.normalizedName;
        delete ret.__v;
        return ret;
      },
    },
  }
);

categorySchema.pre('validate', function syncNormalized() {
  if (this.name) {
    this.normalizedName = this.name.trim().toLowerCase();
  }
});

export const Category = mongoose.model('Category', categorySchema);
