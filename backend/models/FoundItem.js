const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  claimerName: { type: String },
  proof: { type: String },
  status: { type: String, enum: ['pending', 'verified', 'collected', 'rejected'], default: 'pending' },
  claimedAt: { type: Date, default: Date.now },
});

const foundItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  itemName: { type: String, required: true },
  category: { type: String, required: true },
  foundLocation: { type: String, required: true },
  foundDate: { type: Date, required: true },
  description: { type: String },
  imageData: { type: String },
  imageType: { type: String },
  finderName: { type: String },
  status: { type: String, default: 'unclaimed' },
  claims: [claimSchema],
}, { timestamps: true });

module.exports = mongoose.model('FoundItem', foundItemSchema);