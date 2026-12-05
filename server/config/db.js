import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async (uri = env.MONGO_URI) => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
};
