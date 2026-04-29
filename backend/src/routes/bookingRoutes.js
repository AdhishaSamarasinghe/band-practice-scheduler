const express = require('express');
const { createBooking, getUpcomingBookings } = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/upcoming', protect, getUpcomingBookings);
router.post('/', protect, createBooking);

module.exports = router;