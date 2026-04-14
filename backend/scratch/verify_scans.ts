import dotenv from 'dotenv';
dotenv.config();
import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const UNIQUE_CODE = 'TEST-QR-1776147241909'; // From my previous run

async function testScans() {
  console.log('Testing First Scan (EXIT)...');
  try {
    const res1 = await axios.post(`${API_URL}/outpasses/verify-qr`, { uniqueCode: UNIQUE_CODE });
    console.log('Scan 1 Response:', res1.data);

    console.log('\nTesting Second Scan (ENTRY)...');
    const res2 = await axios.post(`${API_URL}/outpasses/verify-qr`, { uniqueCode: UNIQUE_CODE });
    console.log('Scan 2 Response:', res2.data);

    console.log('\nTesting Third Scan (EXPIRED)...');
    try {
      await axios.post(`${API_URL}/outpasses/verify-qr`, { uniqueCode: UNIQUE_CODE });
    } catch (err: any) {
      console.log('Scan 3 Response (Expected Error):', err.response.data);
    }
  } catch (err: any) {
    console.error('Scan Failed:', err.response?.data || err.message);
  }
}

testScans();
