import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: [80, 'Country cannot exceed 80 characters'],
    },
    region: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one destination image is required',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Adventure', 'Beach', 'Heritage', 'Hill Station', 'City', 'Wildlife', 'Wellness'],
        message: 'Invalid destination category',
      },
    },
    bestSeason: {
      type: String,
      required: [true, 'Best season is required'],
      trim: true,
    },
    highlights: [{ type: String, trim: true }],
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', description: 'text', category: 'text' });

export const Destination = mongoose.model('Destination', destinationSchema);
