import { Card } from './Card';
import { DAY_LABELS, formatTimeRange } from '../lib/schedule';

export const AvailabilityPreview = ({ title, slots = [], emptyMessage = 'No shared times found yet.' }) => {
  const groupedSlots = Array.from({ length: 7 }, () => []);

  slots.forEach((slot) => {
    const dayOfWeek = Number(slot.dayOfWeek);
    if (dayOfWeek >= 0 && dayOfWeek < 7) {
      groupedSlots[dayOfWeek].push(slot);
    }
  });

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Availability</p>
        <h3 className="mt-2 text-xl font-semibold text-white">{title}</h3>
      </div>

      <div className="space-y-4">
        {groupedSlots.some((daySlots) => daySlots.length > 0) ? (
          groupedSlots.map((daySlots, dayOfWeek) => (
            <div key={DAY_LABELS[dayOfWeek]} className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-white">{DAY_LABELS[dayOfWeek]}</p>
                <p className="text-xs uppercase tracking-[0.24em] text-white/40">{daySlots.length} slot{daySlots.length === 1 ? '' : 's'}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {daySlots.map((slot, index) => (
                  <span key={`${slot.startTime}-${slot.endTime}-${index}`} className="rounded-full border border-white/10 bg-ink-100/10 px-3 py-2 text-xs font-medium text-ink-50">
                    {formatTimeRange(slot)}
                  </span>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-white/50">
            {emptyMessage}
          </div>
        )}
      </div>
    </Card>
  );
};