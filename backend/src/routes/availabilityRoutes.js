const express = require('express');
const { getMyAvailability, saveMyAvailability } = require('../controllers/availabilityController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, getMyAvailability);
router.put('/me', protect, saveMyAvailability);

module.exports = router;