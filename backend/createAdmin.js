// Run this file once: node backend/createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const hashed = await bcrypt.hash('admin123', 10);
  await User.create({ name: 'Admin', registerId: 'ADMIN001', password: hashed, role: 'admin' });
  console.log('Admin created! ID: ADMIN001, Password: admin123');
  process.exit();
});