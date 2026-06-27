const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Login
const login = async (req, res) => {
  const { registerId, password, role } = req.body;
  try {
    const user = await User.findOne({ registerId, role });
    if (!user) return res.status(400).json({ message: 'User not found. Contact admin.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Wrong password.' });

    const token = jwt.sign(
      { id: user._id, registerId: user.registerId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { name: user.name, registerId: user.registerId, college: user.college, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin creates user
const adminCreateUser = async (req, res) => {
  const { name, registerId, email, password, college, department, phone, role } = req.body;
  try {
    const existing = await User.findOne({ registerId });
    if (existing) return res.status(400).json({ message: 'Register ID already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, registerId, email, password: hashed, college, department, phone, role });
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Keep register for compatibility
const register = async (req, res) => {
  res.status(403).json({ message: 'Registration only allowed by admin.' });
};

module.exports = { register, login, adminCreateUser, getAllUsers, deleteUser };