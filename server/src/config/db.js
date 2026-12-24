import mongoose from 'mongoose';
import { env } from './env.js';

const globalForMongoose = globalThis;
const cached = (globalForMongoose.__tableBiteMongoose ??= {
  conn: null,
  promise: null,
});

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDB() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI (or MONGO_URI) is not defined in environment variables.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.mongoUri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m.connection)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
}
