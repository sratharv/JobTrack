const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jobtracker';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected ->', mongoose.connection.host + '/' + mongoose.connection.name);
  } catch (err) {
    console.error('\nCould not connect to MongoDB at: ' + uri);
    console.error('Reason:', err.message);
    console.error('\nFix: start MongoDB locally (mongod), OR set MONGO_URI in .env to a MongoDB Atlas URL,');
    console.error('OR run everything with Docker:  docker compose up --build\n');
    process.exit(1);
  }
}

module.exports = connectDB;
