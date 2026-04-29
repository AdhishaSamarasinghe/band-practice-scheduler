const asyncHandler = require('../utils/asyncHandler');
const Availability = require('../models/Availability');
const { normalizeTimeInput, timeToMinutes } = require('../utils/timeSlots');

const normalizeSlots = (slots) => {
  if (!Array.isArray(slots)) {
    throw new Error('Slots must be an array.');
  }

  return slots.map((slot) => {
    const dayOfWeek = Number(slot.dayOfWeek);
    const startTime = normalizeTimeInput(slot.startTime);
    const endTime = normalizeTimeInput(slot.endTime);

    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      throw new Error('dayOfWeek must be between 0 and 6.');
    }

    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      throw new Error('endTime must be later than startTime.');
    }

    return {
      dayOfWeek,
      startTime,
      endTime,
    };
  });
};

const getMyAvailability = asyncHandler(async (req, res) => {
  const availability = await Availability.findOne({ user: req.user._id });

  res.json({
    availability: availability || {
      user: req.user._id,
      slots: [],
    },
  });
});

const saveMyAvailability = asyncHandler(async (req, res) => {
  try {
    const slots = normalizeSlots(req.body.slots || []);

    const availability = await Availability.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, slots },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ availability });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = {
  getMyAvailability,
  saveMyAvailability,
};