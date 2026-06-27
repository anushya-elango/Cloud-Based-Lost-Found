const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

const searchItems = async (req, res) => {
  const { keyword, category, location, date } = req.query;

  const filter = {};
  if (keyword) filter.itemName = { $regex: keyword, $options: 'i' };
  if (category) filter.category = category;
  if (location) filter.$or = [
    { lostLocation: { $regex: location, $options: 'i' } },
    { foundLocation: { $regex: location, $options: 'i' } }
  ];

  try {
    const lostItems = await LostItem.find({ ...filter, ...(filter.$or ? {} : {}) })
      .populate('userId', 'name email');
    const foundItems = await FoundItem.find(filter)
      .populate('userId', 'name email');

    res.json({ lostItems, foundItems });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { searchItems };