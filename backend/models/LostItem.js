const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  itemName: { type: String, required: true },
  category: { type: String, required: true }, // Wallet, Keys, Laptop, etc.
  lostLocation: { type: String, required: true },
  lostDate: { type: Date, required: true },
  description: { type: String },
  status: { type: String, default: 'lost' }, // lost / found
}, { timestamps: true });

module.exports = mongoose.model('LostItem', lostItemSchema);