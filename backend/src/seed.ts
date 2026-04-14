/**
 * Seed script - creates default users in MongoDB
 * Run with: npx ts-node src/seed.ts
 */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User';
import Management from './models/Management';
import Warden from './models/Warden';
import Student from './models/Student';
import SystemSetting from './models/SystemSetting';

import dns from 'dns';
// Force Node.js to use Google DNS (8.8.8.8) for resolving MongoDB Atlas hostnames
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const MONGO_URI = process.env.DATABASE_URL!;

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected!');

  // Create Management Admin
  const existingAdmin = await User.findOne({ email: 'admin@smarthostel.com' });
  if (!existingAdmin) {
    const adminUser = await User.create({
      name: 'Hostel Manager',
      email: 'admin@smarthostel.com',
      password: 'Admin@123',
      role: 'MANAGEMENT',
      phoneNumber: '+91 9000000001',
    });
    await Management.create({
      userId: adminUser._id,
      department: 'Hostel Administration',
      accessLevel: 'ADMIN',
    });
    console.log('Created management: admin@smarthostel.com / Admin@123');
  } else {
    console.log('Management user already exists');
  }

  // Create Warden
  const existingWarden = await User.findOne({ email: 'warden@smarthostel.com' });
  if (!existingWarden) {
    const wardenUser = await User.create({
      name: 'Warden Sharma',
      email: 'warden@smarthostel.com',
      password: 'Warden@123',
      role: 'WARDEN',
      phoneNumber: '+91 9000000002',
    });
    await Warden.create({
      userId: wardenUser._id,
      hostelBlock: 'Block A',
      contactNumber: '+91 9000000002',
    });
    console.log('Created warden: warden@smarthostel.com / Warden@123');
  } else {
    console.log('Warden user already exists');
  }

  // Create Demo Student
  const existingStudent = await User.findOne({ email: 'student@smarthostel.com' });
  if (!existingStudent) {
    const studentUser = await User.create({
      name: 'Ravi Kumar',
      email: 'student@smarthostel.com',
      password: 'Student@123',
      role: 'STUDENT',
      phoneNumber: '+91 9000000003',
    });
    await Student.create({
      userId: studentUser._id,
      rollNumber: 'CS2021001',
      roomNumber: 'A101',
      blockWing: 'Block A',
      yearOfStudy: 3,
      admissionDate: new Date('2021-08-01'),
      parentContact: '+91 9000000004',
    });
    console.log('Created student: student@smarthostel.com / Student@123');
  } else {
    console.log('Student user already exists');
  }

  // Create Security Guard
  const existingSecurity = await User.findOne({ email: 'security@smarthostel.com' });
  if (!existingSecurity) {
    await User.create({
      name: 'Security Guard',
      email: 'security@smarthostel.com',
      password: 'Security@123',
      role: 'SECURITY',
      phoneNumber: '+91 9000000005',
    });
    console.log('Created security: security@smarthostel.com / Security@123');
  } else {
    console.log('Security user already exists');
  }

  // Create default settings
  await SystemSetting.findOneAndUpdate(
    { key: 'emergency-ambulance' },
    { value: '+91 108' },
    { upsert: true }
  );
  console.log('Default settings created');

  await mongoose.disconnect();
  console.log('\nSeeding complete! Use these credentials to login:');
  console.log('Management: admin@smarthostel.com / Admin@123');
  console.log('Warden:     warden@smarthostel.com / Warden@123');
  console.log('Student:    student@smarthostel.com / Student@123');
  console.log('Security:   security@smarthostel.com / Security@123');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
