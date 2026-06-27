const FoundItem = require('../models/FoundItem');
const LostItem = require('../models/LostItem');
const User = require('../models/User');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Report a found item
const reportFound = async (req, res) => {
  const { itemName, category, foundLocation, foundDate, description, finderName } = req.body;
  try {
    let imageData = '';
    let imageType = '';
    if (req.file) {
      imageData = req.file.buffer.toString('base64');
      imageType = req.file.mimetype;
    }

    const item = await FoundItem.create({
      userId: req.user.id,
      itemName, category, foundLocation, foundDate,
      description, finderName, imageData, imageType
    });

    // Auto-notify matching lost item reporters
    const lostMatches = await LostItem.find({
      category,
      status: 'lost',
      itemName: { $regex: itemName, $options: 'i' }
    }).populate('userId');

    for (const lost of lostMatches) {
      if (lost.userId?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: lost.userId.email,
          subject: '🎉 Potential Match Found for Your Lost Item!',
          html: `
            <div style="font-family:Arial;padding:32px;max-width:520px;background:#f8fafc;border-radius:12px;">
              <h2 style="color:#22c55e;margin:0 0 16px;">Potential Match Found!</h2>
              <p style="color:#334155;">Hi <b>${lost.userId.name}</b>,</p>
              <p style="color:#334155;">Someone found a <b>${itemName}</b> at <b>${foundLocation}</b>.</p>
              <p style="color:#334155;">Log in to the Lost & Found portal to view and claim the item.</p>
              <a href="http://localhost:5173/search"
                style="display:inline-block;background:#3b82f6;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px;">
                View Item →
              </a>
              <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
                Lost & Found Network · Educational Institution Platform
              </p>
            </div>
          `
        });
      }
    }

    res.status(201).json({ message: 'Found item reported', notifiedUsers: lostMatches.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all found items
const getFoundItems = async (req, res) => {
  try {
    const items = await FoundItem.find()
      .populate('userId', 'name email college')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Submit a claim
const submitClaim = async (req, res) => {
  const { proof, claimerName } = req.body;
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const alreadyClaimed = item.claims.find(
      c => c.userId?.toString() === req.user.id
    );
    if (alreadyClaimed) {
      return res.status(400).json({ message: 'You already submitted a claim for this item' });
    }

    item.claims.push({ userId: req.user.id, claimerName, proof, status: 'pending' });
    item.status = 'claimed';
    await item.save();

    res.json({ message: 'Claim submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get my claims
const getMyClaims = async (req, res) => {
  try {
    const items = await FoundItem.find({ 'claims.userId': req.user.id });
    const myClaims = items.map(item => {
      const claim = item.claims.find(
        c => c.userId?.toString() === req.user.id
      );
      return {
        itemId: item._id,
        itemName: item.itemName,
        category: item.category,
        foundLocation: item.foundLocation,
        imageData: item.imageData,
        imageType: item.imageType,
        claimStatus: claim.status,
        proof: claim.proof,
        claimedAt: claim.claimedAt,
      };
    });
    res.json(myClaims);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin updates claim status
const updateClaimStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const item = await FoundItem.findById(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const claim = item.claims.id(req.params.claimId);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    claim.status = status;
    if (status === 'collected') item.status = 'collected';
    await item.save();

    res.json({ message: `Claim marked as ${status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get MY found items
const getMyFoundItems = async (req, res) => {
  try {
    const items = await FoundItem.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete found item
const deleteFoundItem = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    await FoundItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  reportFound,
  getFoundItems,
  submitClaim,
  getMyClaims,
  updateClaimStatus,
  getMyFoundItems,
  deleteFoundItem
};