import { Plus, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { createEmptySlot, DAY_LABELS } from '../lib/schedule';

export const SlotEditor = ({ value, onChange }) => {
  const updateSlotsForDay = (dayOfWeek, nextSlots) => {
    const nextValue = value.map((daySlots, index) => (index === dayOfWeek ? nextSlots : daySlots));
    onChange(nextValue);
  };

  const addSlot = (dayOfWeek) => {
    updateSlotsForDay(dayOfWeek, [...value[dayOfWeek], createEmptySlot()]);
  };

  const removeSlot = (dayOfWeek, slotIndex) => {
    updateSlotsForDay(
      dayOfWeek,
      value[dayOfWeek].filter((_, index) => index !== slotIndex)
    );
  };

  const updateSlot = (dayOfWeek, slotIndex, field, nextValue) => {
    const nextSlots = value[dayOfWeek].map((slot, index) => {
      if (index !== slotIndex) {
        return slot;
      }

      return {
        ...slot,
        [field]: nextValue,
      };
    });

    updateSlotsForDay(dayOfWeek, nextSlots);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {value.map((daySlots, dayOfWeek) => (
        <Card key={DAY_LABELS[dayOfWeek]} className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">{DAY_LABELS[dayOfWeek]}</p>
              <p className="text-xs text-white/45">Add one or more rehearsal windows.</p>
            </div>
            <Button variant="ghost" onClick={() => addSlot(dayOfWeek)} className="px-3 py-2 text-xs">
              <Plus className="h-4 w-4" />
              Add slot
            </Button>
          </div>

          <div className="space-y-3">
            {daySlots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/4 px-4 py-5 text-sm text-white/45">
                No availability set yet.
              </div>
            ) : null}

            {daySlots.map((slot, slotIndex) => (
              <div key={`${dayOfWeek}-${slotIndex}`} className="grid gap-3 rounded-2xl border border-white/10 bg-white/6 p-4 md:grid-cols-[1fr_1fr_auto]">
                <label className="flex flex-col gap-2 text-sm text-white/70">
                  <span>Start</span>
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(event) => updateSlot(dayOfWeek, slotIndex, 'startTime', event.target.value)}
                    className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-white outline-none focus:border-ink-200"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm text-white/70">
                  <span>End</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(event) => updateSlot(dayOfWeek, slotIndex, 'endTime', event.target.value)}
                    className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-white outline-none focus:border-ink-200"
                  />
                </label>
                <div className="flex items-end justify-end">
                  <Button
                    variant="ghost"
                    onClick={() => removeSlot(dayOfWeek, slotIndex)}
                    className="px-3 py-3 text-white/65 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
};