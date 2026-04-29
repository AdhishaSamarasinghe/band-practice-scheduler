const express = require('express');
const {
  createBand,
  getCommonAvailability,
  getCostSplit,
  getMyBand,
  joinBand,
} = require('../controllers/bandController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createBand);
router.post('/join', protect, joinBand);
router.get('/me', protect, getMyBand);
router.get('/:bandId/common-availability', protect, getCommonAvailability);
router.get('/:bandId/cost-split', protect, getCostSplit);

module.exports = router;