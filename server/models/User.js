import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const savedTravellerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, min: 0, max: 120 },
    relation: { type: String, trim: true, maxlength: 40 },
    nationality: { type: String, trim: true, maxlength: 60 },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['traveller', 'provider', 'admin'],
        message: 'Role must be traveller, provider, or admin',
      },
      default: 'traveller',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    profile: {
      phone: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, maxlength: 500, default: '' },
      companyName: { type: String, trim: true, maxlength: 100, default: '' },
      preferences: {
        travelStyle: {
          type: String,
          enum: ['Budget', 'Mid-Range', 'Luxury', 'Adventure', 'Cultural', 'Relaxed'],
          default: 'Mid-Range',
        },
        interests: [{ type: String, trim: true }],
        dietaryNotes: { type: String, trim: true, default: '' },
      },
      savedTravellers: [savedTravellerSchema],
    },
    savedDestinations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination',
      },
    ],
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      },
    },
  }
);

userSchema.methods.matchPassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

export const User = mongoose.model('User', userSchema);
