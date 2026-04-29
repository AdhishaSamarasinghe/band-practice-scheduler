const asyncHandler = require('../utils/asyncHandler');
const Band = require('../models/Band');
const Availability = require('../models/Availability');
const Booking = require('../models/Booking');
const {
  calculateCommonAvailabilityForDay,
  getDateKey,
  getDayOfWeekFromDateKey,
  isSlotWithinAvailability,
  isValidDateKey,
  normalizeTimeInput,
  roundCurrency,
} = require('../utils/timeSlots');

const getCurrentBand = async (user) => {
  if (!user.band) {
    return null;
  }

  return Band.findById(user.band).populate('members', 'name email');
};

const getUpcomingBookings = asyncHandler(async (req, res) => {
  const band = await getCurrentBand(req.user);

  if (!band) {
    return res.json({ bookings: [] });
  }

  const todayKey = getDateKey();

  const bookings = await Booking.find({
    band: band._id,
    status: 'confirmed',
    date: { $gte: todayKey },
  })
    .sort({ date: 1, startTime: 1 })
    .populate('members', 'name email')
    .populate('createdBy', 'name email');

  res.json({ bookings });
});

const createBooking = asyncHandler(async (req, res) => {
  const band = await getCurrentBand(req.user);

  if (!band) {
    return res.status(400).json({ message: 'Join or create a band before booking a session.' });
  }

  const { date, dayOfWeek, startTime, endTime, studioCost } = req.body;

  if (!date || !startTime || !endTime) {
    return res.status(400).json({ message: 'Date, start time, and end time are required.' });
  }

  if (!isValidDateKey(date)) {
    return res.status(400).json({ message: 'Date must use the YYYY-MM-DD format.' });
  }

  if (date < getDateKey()) {
    return res.status(400).json({ message: 'Bookings must be scheduled for today or a future date.' });
  }

  const normalizedStartTime = normalizeTimeInput(startTime);
  const normalizedEndTime = normalizeTimeInput(endTime);
  const numericDayOfWeek = Number.isInteger(Number(dayOfWeek))
    ? Number(dayOfWeek)
    : getDayOfWeekFromDateKey(date);

  if (timeToCompare(normalizedEndTime) <= timeToCompare(normalizedStartTime)) {
    return res.status(400).json({ message: 'End time must be later than start time.' });
  }

  const availabilityDocuments = await Availability.find({
    user: { $in: band.members },
  });

  const availabilityByUserId = new Map(
    availabilityDocuments.map((document) => [document.user.toString(), document])
  );

  const normalizedAvailabilityDocuments = band.members.map((memberId) => {
    return availabilityByUserId.get(memberId.toString()) || { slots: [] };
  });

  const commonSlots = calculateCommonAvailabilityForDay(normalizedAvailabilityDocuments, numericDayOfWeek);

  if (!isSlotWithinAvailability(commonSlots, numericDayOfWeek, normalizedStartTime, normalizedEndTime)) {
    return res.status(400).json({
      message: 'The selected time slot is not available for every band member.',
    });
  }

  const conflictingBooking = await Booking.findOne({
    band: band._id,
    date,
    status: 'confirmed',
    startTime: { $lt: normalizedEndTime },
    endTime: { $gt: normalizedStartTime },
  });

  if (conflictingBooking) {
    return res.status(409).json({ message: 'This time slot is already booked.' });
  }

  const studioCostValue = studioCost === undefined || studioCost === null || studioCost === ''
    ? null
    : Number(studioCost);

  if (studioCostValue !== null && (!Number.isFinite(studioCostValue) || studioCostValue < 0)) {
    return res.status(400).json({ message: 'Studio cost must be a non-negative number.' });
  }

  const costPerPerson = studioCostValue === null
    ? null
    : roundCurrency(studioCostValue / band.members.length);

  const booking = await Booking.create({
    band: band._id,
    date,
    dayOfWeek: numericDayOfWeek,
    startTime: normalizedStartTime,
    endTime: normalizedEndTime,
    members: band.members,
    createdBy: req.user._id,
    studioCost: studioCostValue,
    costPerPerson,
  });

  const populatedBooking = await Booking.findById(booking._id)
    .populate('members', 'name email')
    .populate('createdBy', 'name email');

  res.status(201).json({ booking: populatedBooking });
});

const timeToCompare = (timeValue) => {
  const [hours, minutes] = timeValue.split(':').map(Number);
  return hours * 60 + minutes;
};

module.exports = {
  createBooking,
  getUpcomingBookings,
};