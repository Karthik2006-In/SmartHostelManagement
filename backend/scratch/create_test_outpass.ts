import dotenv from 'dotenv';
dotenv.config();
import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
import mongoose from 'mongoose';
import Outpass from '../src/models/Outpass';
import Student from '../src/models/Student';
import User from '../src/models/User';

async function test() {
  await mongoose.connect(process.env.DATABASE_URL!);
  console.log('Connected to DB');

  const studentUser = await User.findOne({ email: 'student@smarthostel.com' });
  const student = await Student.findOne({ userId: studentUser?._id });

  if (!student) {
    console.error('Student not found');
    process.exit(1);
  }

  // Create an APPROVED outpass
  const uniqueCode = 'TEST-QR-' + Date.now();
  const outpass = await Outpass.create({
    studentId: student._id,
    purpose: 'Testing two-step verification',
    outDate: new Date(),
    outTime: '10:00 AM',
    inTime: '06:00 PM',
    destination: 'Test City',
    emergencyContact: '1234567890',
    uniqueCode,
    status: 'APPROVED'
  });

  console.log(`Created approved outpass with code: ${uniqueCode}`);
  
  await mongoose.disconnect();
}

test();
