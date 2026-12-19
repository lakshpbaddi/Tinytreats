import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Add it to your .env file before starting the API.');
  }

  mongoose.connection.on('connected', () => {
    console.info(`MongoDB connected to database "${mongoose.connection.name}".`);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected.');
  });
  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    throw error;
  }
}
