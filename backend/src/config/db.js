import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGO_URI is missing. Copy backend/.env.example to backend/.env and add your MongoDB Atlas URI.'
    );
  }

  const dbName = process.env.MONGO_DB_NAME || 'assignment-system';
  const conn = await mongoose.connect(mongoUri, { dbName });
  console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
}
