const DAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const normalizeTimeInput = (timeValue) => {
  if (typeof timeValue !== 'string') {
    throw new Error('Time values must be strings in HH:mm format.');
  }

  const match = timeValue.trim().match(/^([0-1]\d|2[0-3]):([0-5]\d)$/);
  if (!match) {
    throw new Error(`Invalid time value: ${timeValue}`);
  }

  return match[0];
};

const timeToMinutes = (timeValue) => {
  const normalizedTime = normalizeTimeInput(timeValue);
  const [hours, minutes] = normalizedTime.split(':').map(Number);
  return hours * 60 + minutes;
};

const minutesToTime = (minutesValue) => {
  const hours = Math.floor(minutesValue / 60)
    .toString()
    .padStart(2, '0');
  const minutes = (minutesValue % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

const normalizeInterval = (slot) => {
  const startTime = normalizeTimeInput(slot.startTime);
  const endTime = normalizeTimeInput(slot.endTime);
  const dayOfWeek = Number(slot.dayOfWeek);

  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    throw new Error('dayOfWeek must be a number between 0 and 6.');
  }

  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (end <= start) {
    throw new Error('endTime must be later than startTime.');
  }

  return {
    dayOfWeek,
    start,
    end,
    startTime,
    endTime,
  };
};

const mergeIntervals = (intervals) => {
  if (!intervals.length) {
    return [];
  }

  const sortedIntervals = [...intervals].sort((left, right) => left.start - right.start);
  const mergedIntervals = [sortedIntervals[0]];

  for (let index = 1; index < sortedIntervals.length; index += 1) {
    const currentInterval = sortedIntervals[index];
    const lastInterval = mergedIntervals[mergedIntervals.length - 1];

    if (currentInterval.start <= lastInterval.end) {
      lastInterval.end = Math.max(lastInterval.end, currentInterval.end);
      continue;
    }

    mergedIntervals.push({ ...currentInterval });
  }

  return mergedIntervals;
};

const intersectIntervalSets = (leftIntervals, rightIntervals) => {
  const intersections = [];
  let leftIndex = 0;
  let rightIndex = 0;

  while (leftIndex < leftIntervals.length && rightIndex < rightIntervals.length) {
    const leftInterval = leftIntervals[leftIndex];
    const rightInterval = rightIntervals[rightIndex];

    const start = Math.max(leftInterval.start, rightInterval.start);
    const end = Math.min(leftInterval.end, rightInterval.end);

    if (start < end) {
      intersections.push({ start, end });
    }

    if (leftInterval.end < rightInterval.end) {
      leftIndex += 1;
    } else {
      rightIndex += 1;
    }
  }

  return intersections;
};

const calculateCommonAvailabilityForDay = (availabilityDocuments, dayOfWeek) => {
  const numericDayOfWeek = Number(dayOfWeek);

  if (!Number.isInteger(numericDayOfWeek) || numericDayOfWeek < 0 || numericDayOfWeek > 6) {
    throw new Error('dayOfWeek must be a number between 0 and 6.');
  }

  const memberIntervals = availabilityDocuments.map((availabilityDocument) => {
    const dayIntervals = (availabilityDocument?.slots || [])
      .filter((slot) => Number(slot.dayOfWeek) === numericDayOfWeek)
      .map(normalizeInterval);

    return mergeIntervals(dayIntervals);
  });

  if (!memberIntervals.length || memberIntervals.some((intervals) => intervals.length === 0)) {
    return [];
  }

  const commonIntervals = memberIntervals.slice(1).reduce((currentIntervals, nextIntervals) => {
    return intersectIntervalSets(currentIntervals, nextIntervals);
  }, memberIntervals[0]);

  return commonIntervals.map((interval) => ({
    dayOfWeek: numericDayOfWeek,
    dayLabel: DAY_LABELS[numericDayOfWeek],
    startTime: minutesToTime(interval.start),
    endTime: minutesToTime(interval.end),
  }));
};

const calculateCommonAvailability = (availabilityDocuments) => {
  const groupedAvailability = [];

  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek += 1) {
    const dayAvailability = calculateCommonAvailabilityForDay(availabilityDocuments, dayOfWeek);
    groupedAvailability.push(...dayAvailability);
  }

  return groupedAvailability;
};

const isSlotWithinAvailability = (commonSlots, dayOfWeek, startTime, endTime) => {
  const numericDayOfWeek = Number(dayOfWeek);
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  return commonSlots.some((slot) => {
    if (Number(slot.dayOfWeek) !== numericDayOfWeek) {
      return false;
    }

    return start >= timeToMinutes(slot.startTime) && end <= timeToMinutes(slot.endTime);
  });
};

const isValidDateKey = (dateKey) => /^\d{4}-\d{2}-\d{2}$/.test(dateKey);

const getDateKey = (dateValue = new Date()) => {
  const offsetDate = new Date(dateValue.getTime() - dateValue.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
};

const getDayOfWeekFromDateKey = (dateKey) => {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD.');
  }

  const parsedDate = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error('Invalid date value.');
  }

  return parsedDate.getDay();
};

const roundCurrency = (value) => Number(Number(value).toFixed(2));

module.exports = {
  DAY_LABELS,
  calculateCommonAvailability,
  calculateCommonAvailabilityForDay,
  getDateKey,
  getDayOfWeekFromDateKey,
  isSlotWithinAvailability,
  isValidDateKey,
  minutesToTime,
  normalizeInterval,
  normalizeTimeInput,
  roundCurrency,
  timeToMinutes,
};