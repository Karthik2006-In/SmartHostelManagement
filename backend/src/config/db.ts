import mongoose from 'mongoose';
import dns from 'dns';
import dotenv from 'dotenv';
dotenv.config();

// Force Node.js to use Google DNS (8.8.8.8) for resolving MongoDB Atlas hostnames
// This bypasses local ISP/router DNS that may block MongoDB SRV records
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const MONGO_URI = process.env.DATABASE_URL || '';

export const connectDB = async () => {
  if (!MONGO_URI) {
    console.error('❌ MONGO_URI is not defined in .env file');
    return;
  }

  console.log('Attempting MongoDB connection...');
  try {
    // dns.setServers is already called at the top level
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log('✅ MongoDB connected successfully!');
  } catch (err: any) {
    console.error('❌ MongoDB connection failed:', err.message);
    if (err.message.includes('querySrv EREFUSED') || err.message.includes('ECONNREFUSED')) {
      console.warn('💡 Tip: Your network might be blocking MongoDB Atlas SRV records. Try using the standard connection string (mongodb://) instead of (mongodb+srv://).');
    }
  }
};

export default mongoose;
