import dotenv from 'dotenv';
dotenv.config();
import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
import mongoose from 'mongoose';
import Outpass from '../src/models/Outpass';
import Student from '../src/models/Student';
import User from '../src/models/User';
import * as outpassController from '../src/controllers/outpassController';

async function verifyLogic() {
  await mongoose.connect(process.env.DATABASE_URL!);
  console.log('Connected to DB');

  const studentUser = await User.findOne({ email: 'student@smarthostel.com' });
  const student = await Student.findOne({ userId: studentUser?._id });

  const uniqueCode = 'VERIFY-QR-' + Date.now();
  await Outpass.create({
    studentId: student!._id,
    purpose: 'Verification',
    outDate: new Date(),
    outTime: '10 AM',
    inTime: '2 PM',
    destination: 'Test',
    emergencyContact: '111',
    uniqueCode,
    status: 'APPROVED'
  });

  console.log('\n--- SCAN 1 (EXIT) ---');
  let resData: any;
  const req1 = { body: { uniqueCode }, user: { id: 'security-1' } } as any;
  const res1 = {
    status: (code: number) => ({ json: (data: any) => { resData = data; return res1; } }),
    json: (data: any) => { resData = data; return res1; }
  } as any;

  await outpassController.verifyQRCode(req1, res1);
  console.log('Response:', resData.message);
  console.log('Status:', resData.outpass.status);
  console.log('ActualOutTime:', resData.outpass.actualOutTime);

  console.log('\n--- SCAN 2 (ENTRY) ---');
  await outpassController.verifyQRCode(req1, res1);
  console.log('Response:', resData.message);
  console.log('Status:', resData.outpass.status);
  console.log('ActualInTime:', resData.outpass.actualInTime);

  console.log('\n--- SCAN 3 (EXPIRATION) ---');
  try {
    await outpassController.verifyQRCode(req1, res1);
    console.log('Response:', resData.message);
  } catch (e) {
    console.log('Expected error caught');
  }

  await mongoose.disconnect();
}

verifyLogic();
