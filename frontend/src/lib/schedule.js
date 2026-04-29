export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const createEmptySlot = () => ({
  startTime: '18:00',
  endTime: '21:00',
});

export const createEmptyWeekSchedule = () => Array.from({ length: 7 }, () => []);

export const groupSlotsByDay = (slots = []) => {
  const groupedSlots = createEmptyWeekSchedule();

  slots.forEach((slot) => {
    const dayOfWeek = Number(slot.dayOfWeek);

    if (dayOfWeek < 0 || dayOfWeek > 6) {
      return;
    }

    groupedSlots[dayOfWeek].push({
      dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
  });

  return groupedSlots.map((daySlots) => daySlots.sort((left, right) => left.startTime.localeCompare(right.startTime)));
};

export const flattenSlotsByDay = (slotsByDay = []) => {
  return slotsByDay.flatMap((daySlots, dayOfWeek) => {
    return daySlots
      .filter((slot) => slot.startTime && slot.endTime)
      .map((slot) => ({
        dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
      }));
  });
};

export const getDayOfWeekFromDateKey = (dateKey) => {
  if (!dateKey) {
    return 0;
  }

  return new Date(`${dateKey}T00:00:00`).getDay();
};

export const getLocalDateKey = (dateValue = new Date()) => {
  const offsetDate = new Date(dateValue.getTime() - dateValue.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
};

export const formatTime = (timeValue) => {
  if (!timeValue) {
    return '--';
  }

  const [hours, minutes] = timeValue.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${suffix}`;
};

export const formatTimeRange = (slot) => `${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`;

export const formatDateLabel = (dateKey) => {
  if (!dateKey) {
    return '--';
  }

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${dateKey}T00:00:00`));
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));

export const formatDisplayDateTime = (dateKey, timeValue) => `${formatDateLabel(dateKey)} at ${formatTime(timeValue)}`;