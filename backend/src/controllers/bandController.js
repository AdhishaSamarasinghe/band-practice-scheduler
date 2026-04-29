const crypto = require('crypto');
const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const Band = require('../models/Band');
const User = require('../models/User');
const Availability = require('../models/Availability');
const { splitCostEvenly } = require('../utils/cost');
const {
  calculateCommonAvailability,
  calculateCommonAvailabilityForDay,
  roundCurrency,
} = require('../utils/timeSlots');

const ensureBandPopulation = async (bandId) => {
  return Band.findById(bandId)
    .populate('owner', 'name email')
    .populate('members', 'name email');
};

const generateInviteCode = async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = crypto.randomBytes(3).toString('hex').toUpperCase();
    const existingBand = await Band.findOne({ inviteCode: code });

    if (!existingBand) {
      return code;
    }
  }

  throw new Error('Unable to generate a unique invite code.');
};

const createBand = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: 'Band name is required.' });
  }

  if (req.user.band) {
    return res.status(400).json({ message: 'You are already a member of a band.' });
  }

  const inviteCode = await generateInviteCode();

  const band = await Band.create({
    name: name.trim(),
    inviteCode,
    owner: req.user._id,
    members: [req.user._id],
  });

  await User.findByIdAndUpdate(req.user._id, { band: band._id });

  const populatedBand = await ensureBandPopulation(band._id);

  res.status(201).json({ band: populatedBand });
});

const joinBand = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;

  if (!inviteCode || !inviteCode.trim()) {
    return res.status(400).json({ message: 'Invite code is required.' });
  }

  if (req.user.band) {
    return res.status(400).json({ message: 'You are already a member of a band.' });
  }

  const band = await Band.findOne({ inviteCode: inviteCode.trim().toUpperCase() });

  if (!band) {
    return res.status(404).json({ message: 'Band not found.' });
  }

  await Band.findByIdAndUpdate(band._id, { $addToSet: { members: req.user._id } });
  await User.findByIdAndUpdate(req.user._id, { band: band._id });

  const populatedBand = await ensureBandPopulation(band._id);

  res.json({ band: populatedBand });
});

const getMyBand = asyncHandler(async (req, res) => {
  if (!req.user.band) {
    return res.json({ band: null });
  }

  const band = await ensureBandPopulation(req.user.band);

  if (!band) {
    return res.status(404).json({ message: 'Band not found.' });
  }

  res.json({ band });
});

const getCommonAvailability = asyncHandler(async (req, res) => {
  const { bandId } = req.params;
  const { dayOfWeek } = req.query;

  if (!mongoose.isValidObjectId(bandId)) {
    return res.status(400).json({ message: 'Invalid band id.' });
  }

  if (!req.user.band || req.user.band.toString() !== bandId) {
    return res.status(403).json({ message: 'You do not have access to this band.' });
  }

  const band = await Band.findById(bandId);

  if (!band) {
    return res.status(404).json({ message: 'Band not found.' });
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

  const commonSlots = dayOfWeek !== undefined
    ? calculateCommonAvailabilityForDay(normalizedAvailabilityDocuments, dayOfWeek)
    : calculateCommonAvailability(normalizedAvailabilityDocuments);

  res.json({
    bandId,
    dayOfWeek: dayOfWeek !== undefined ? Number(dayOfWeek) : null,
    commonSlots,
  });
});

const getCostSplit = asyncHandler(async (req, res) => {
  const { bandId } = req.params;
  const totalCostValue = Number(req.query.totalCost ?? req.body.totalCost);

  if (!mongoose.isValidObjectId(bandId)) {
    return res.status(400).json({ message: 'Invalid band id.' });
  }

  if (!req.user.band || req.user.band.toString() !== bandId) {
    return res.status(403).json({ message: 'You do not have access to this band.' });
  }

  if (!Number.isFinite(totalCostValue) || totalCostValue <= 0) {
    return res.status(400).json({ message: 'Total studio cost must be a positive number.' });
  }

  const band = await Band.findById(bandId).populate('members', 'name email');

  if (!band) {
    return res.status(404).json({ message: 'Band not found.' });
  }

  const memberCount = band.members.length || 1;
  const perPersonCost = roundCurrency(totalCostValue / memberCount);
  const allocations = splitCostEvenly(totalCostValue, band.members);

  res.json({
    bandId,
    totalCost: roundCurrency(totalCostValue),
    memberCount,
    perPersonCost,
    members: band.members,
    allocations,
  });
});

module.exports = {
  createBand,
  getCommonAvailability,
  getCostSplit,
  getMyBand,
  joinBand,
};