import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'Trip reference is required'],
      index: true,
    },
    dayNumber: {
      type: Number,
      required: [true, 'Day number is required'],
      min: [1, 'Day number must be at least 1'],
    },
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [140, 'Location cannot exceed 140 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [800, 'Notes cannot exceed 800 characters'],
      default: '',
    },
    time: {
      type: String,
      trim: true,
      default: '09:00',
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    category: {
      type: String,
      enum: ['Activity', 'Stay', 'Transport', 'Dining', 'Sightseeing'],
      default: 'Activity',
    },
  },
  { timestamps: true }
);

itineraryItemSchema.index({ tripId: 1, dayNumber: 1, order: 1 });

export const ItineraryItem = mongoose.model('ItineraryItem', itineraryItemSchema);
