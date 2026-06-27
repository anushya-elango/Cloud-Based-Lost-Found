const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const User = require('../models/User');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// Report lost item
const reportLost = async (req, res) => {
  const { itemName, category, lostLocation, lostDate, description } = req.body;
  try {
    const item = await LostItem.create({
      userId: req.user.id,
      itemName, category, lostLocation, lostDate, description
    });

    // Check for potential matches in FoundItems
    const matches = await FoundItem.find({
      category,
      status: 'unclaimed',
      itemName: { $regex: itemName, $options: 'i' }
    });

    if (matches.length > 0) {
      const user = await User.findById(req.user.id);
      if (user?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: '🔔 Potential Match Found for Your Lost Item!',
          html: `
            <div style="font-family:Arial;padding:32px;max-width:520px;background:#f8fafc;">
              <h2 style="color:#3b82f6;">Potential Match Found!</h2>
              <p>Hi <b>${user.name}</b>,</p>
              <p>We found <b>${matches.length}</b> potential match(es) for your lost <b>${itemName}</b>.</p>
              <p>Log in to search and claim your item.</p>
              <a href="http://localhost:5173/search" style="display:inline-block;background:#3b82f6;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px;">View Matches →</a>
            </div>
          `
        });
      }
    }

    res.status(201).json({ item, matchesFound: matches.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all lost items
const getLostItems = async (req, res) => {
  try {
    const items = await LostItem.find()
      .populate('userId', 'name email college')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get MY lost items
const getMyLostItems = async (req, res) => {
  try {
    const items = await LostItem.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete lost item
const deleteLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    await LostItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mark as resolved
const resolveLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    item.status = 'found';
    await item.save();
    res.json({ message: 'Marked as resolved', item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { reportLost, getLostItems, getMyLostItems, deleteLostItem, resolveLostItem };