const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');

// Use a dedicated test database so development/production data is never touched
const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/pulseworks_ai_test';

const connectTestDB = async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'pulseworks_test_secret';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
};

const clearTestDB = async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
};

const closeTestDB = async () => {
  await clearTestDB();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = {
  connectTestDB,
  clearTestDB,
  closeTestDB,
};
