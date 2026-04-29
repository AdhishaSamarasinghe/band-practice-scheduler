const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'band_practice_scheduler',
      },
    });

    await mongoose.connect(memoryServer.getUri());
    console.log('MongoDB in-memory server connected');
    return;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');
};

module.exports = connectDB;