const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Default MongoDB URI if not set in environment
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foam_db';
    
    console.log('🔗 Attempting to connect to MongoDB...');
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log('⚠️  Make sure MongoDB is running on your system!');
    console.log('📝 Install MongoDB or use MongoDB Atlas connection string');
    console.log('💡 Server will continue but database operations will fail');
    // Don't exit - let server start even if DB fails
    // process.exit(1);
  }
};

module.exports = connectDB;

