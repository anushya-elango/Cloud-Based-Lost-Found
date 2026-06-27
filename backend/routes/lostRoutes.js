const express = require('express');
const router = express.Router();
const { reportLost, getLostItems, getMyLostItems, deleteLostItem, resolveLostItem } = require('../controllers/lostController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, reportLost);
router.get('/', getLostItems);
router.get('/my-items', protect, getMyLostItems);
router.delete('/:id', protect, deleteLostItem);
router.patch('/:id/resolve', protect, resolveLostItem);

module.exports = router;