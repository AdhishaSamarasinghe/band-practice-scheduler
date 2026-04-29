import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SlotEditor } from '../components/SlotEditor';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { requestJson } from '../lib/api';
import { createEmptyWeekSchedule, flattenSlotsByDay, groupSlotsByDay } from '../lib/schedule';

export const AvailabilityPage = () => {
  const { user } = useAuth();
  const [slotsByDay, setSlotsByDay] = useState(createEmptyWeekSchedule());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadAvailability = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await requestJson('/availability/me');
        if (active) {
          setSlotsByDay(groupSlotsByDay(response.availability?.slots || []));
        }
      } catch (availabilityError) {
        if (active) {
          setError(availabilityError.message || 'Unable to load availability.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAvailability();

    return () => {
      active = false;
    };
  }, []);

  const totalSlots = useMemo(() => flattenSlotsByDay(slotsByDay).length, [slotsByDay]);

  const saveAvailability = async () => {
    const slots = flattenSlotsByDay(slotsByDay);

    if (slots.length === 0) {
      setError('Add at least one time slot before saving.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await requestJson('/availability/me', {
        method: 'PUT',
        body: { slots },
      });
      setSuccess('Availability saved successfully.');
    } catch (availabilityError) {
      setError(availabilityError.message || 'Unable to save availability.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeUp">
      <Card className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Weekly availability</p>
          <h1 className="mt-2 font-display text-4xl text-white">Tell the band when you can play</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">
            Add any number of time windows for each day. These windows power the common time slot finder and the booking flow.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/6 px-5 py-4">
          <p className="text-xs uppercase tracking-[0.28em] text-white/45">Current slots</p>
          <p className="mt-1 text-3xl font-semibold text-white">{totalSlots}</p>
        </div>
      </Card>

      {error ? <Card className="border-rose-400/20 bg-rose-500/10 text-rose-100">{error}</Card> : null}
      {success ? <Card className="border-emerald-400/20 bg-emerald-500/10 text-emerald-100">{success}</Card> : null}

      {loading ? (
        <Card>
          <Spinner label="Loading availability" />
        </Card>
      ) : (
        <SlotEditor value={slotsByDay} onChange={setSlotsByDay} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-white/50">{user?.name ? `Signed in as ${user.name}` : 'Availability is saved to your profile.'}</p>
        <Button variant="warm" isLoading={saving} onClick={saveAvailability} className="min-w-[180px]">
          <Save className="h-4 w-4" />
          Save availability
        </Button>
      </div>
    </div>
  );
};