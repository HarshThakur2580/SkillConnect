const mongoose = require('mongoose');
const { ensureAdminUser } = require('../utils/ensureAdmin');

let memoryServer = null;
let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  try {
    let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillconnect';

    if (process.env.USE_IN_MEMORY_DB === 'true' && !process.env.VERCEL) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log(`Using in-memory MongoDB at ${uri}`);
    }

    cachedPromise = mongoose.connect(uri, {
      bufferCommands: false,
    });

    const conn = await cachedPromise;
    console.log(`MongoDB connected: ${conn.connection.host}`);
    await ensureAdminUser();
    return conn;
  } catch (error) {
    cachedPromise = null;
    console.error(`MongoDB connection error: ${error.message}`);
    if (process.env.VERCEL) {
      throw error;
    }
    process.exit(1);
  }
};

const disconnectDB = async () => {
  cachedPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
