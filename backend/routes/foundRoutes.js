const express = require('express');
const router = express.Router();
const {
  reportFound, getFoundItems,
  submitClaim, getMyClaims, updateClaimStatus,
  getMyFoundItems, deleteFoundItem
} = require('../controllers/foundController');
const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  }
});

router.get('/my-claims', protect, getMyClaims);
router.get('/my-items', protect, getMyFoundItems);
router.post('/', protect, upload.single('image'), reportFound);
router.get('/', getFoundItems);
router.post('/:id/claim', protect, submitClaim);
router.patch('/:itemId/claims/:claimId', protect, updateClaimStatus);
router.delete('/:id', protect, deleteFoundItem);

module.exports = router;