import mongoose from 'mongoose';

const bookingTravellerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: [true, 'Package reference is required'],
      index: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (value) {
          return !this.startDate || value >= this.startDate;
        },
        message: 'End date must be on or after start date',
      },
    },
    travellers: {
      count: {
        type: Number,
        required: true,
        min: [1, 'At least 1 traveller is required'],
        default: 1,
      },
      details: {
        type: [bookingTravellerSchema],
        default: [],
      },
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'],
        message: 'Invalid booking status',
      },
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['Pending', 'Paid (Simulated)', 'Refunded'],
        message: 'Invalid payment status',
      },
      default: 'Pending',
    },
    paymentMeta: {
      methodLabel: { type: String, trim: true, default: 'Simulated Checkout' },
      simulatedTxnId: { type: String, trim: true, default: '' },
      paidAt: { type: Date },
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    providerNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ packageId: 1, startDate: 1, endDate: 1, status: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
