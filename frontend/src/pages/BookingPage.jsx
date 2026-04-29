import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, Ticket, Wand2 } from 'lucide-react';
import { BandSetupCard } from '../components/BandSetupCard';
import { AvailabilityPreview } from '../components/AvailabilityPreview';
import { BookingList } from '../components/BookingList';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { requestJson } from '../lib/api';
import { formatCurrency, getDayOfWeekFromDateKey, getLocalDateKey } from '../lib/schedule';

export const BookingPage = () => {
  const { user } = useAuth();
  const [band, setBand] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [commonSlots, setCommonSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [commonLoading, setCommonLoading] = useState(false);
  const [form, setForm] = useState({
    date: getLocalDateKey(),
    startTime: '18:00',
    endTime: '21:00',
    studioCost: '',
  });

  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      setLoading(true);
      setError('');

      try {
        const bandResponse = await requestJson('/bands/me');
        const nextBand = bandResponse.band;

        if (active) {
          setBand(nextBand);
        }

        if (nextBand) {
          const bookingsResponse = await requestJson('/bookings/upcoming');
          if (active) {
            setBookings(bookingsResponse.bookings || []);
          }
        }
      } catch (bookingError) {
        if (active) {
          setError(bookingError.message || 'Unable to load booking data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;

    const loadCommonSlots = async () => {
      if (!band?._id) {
        setCommonSlots([]);
        setCommonLoading(false);
        return;
      }

      setCommonLoading(true);

      try {
        const dayOfWeek = getDayOfWeekFromDateKey(form.date);
        const response = await requestJson(`/bands/${band._id}/common-availability?dayOfWeek=${dayOfWeek}`);

        if (active) {
          setCommonSlots(response.commonSlots || []);
        }
      } catch (commonError) {
        if (active) {
          setCommonSlots([]);
          setError(commonError.message || 'Unable to load shared time windows.');
        }
      } finally {
        if (active) {
          setCommonLoading(false);
        }
      }
    };

    loadCommonSlots();

    return () => {
      active = false;
    };
  }, [band, form.date]);

  const suggestedSlots = useMemo(() => commonSlots.slice(0, 4), [commonSlots]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const useCommonWindow = (slot) => {
    setForm((current) => ({
      ...current,
      startTime: slot.startTime,
      endTime: slot.endTime,
    }));
  };

  const createBooking = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await requestJson('/bookings', {
        method: 'POST',
        body: {
          ...form,
          dayOfWeek: getDayOfWeekFromDateKey(form.date),
        },
      });

      setSuccess('Booking created successfully.');
      setBookings((current) => [response.booking, ...current]);
    } catch (bookingError) {
      setError(bookingError.message || 'Unable to create booking.');
    } finally {
      setSaving(false);
    }
  };

  if (!loading && !band) {
    return (
      <div className="space-y-6 animate-fadeUp">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Bookings</p>
          <h1 className="mt-2 font-display text-4xl text-white">Create a band first</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">
            Booking sessions requires a band workspace. Create or join one, then come back to reserve time.
          </p>
        </Card>
        <BandSetupCard />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeUp">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-sunset-300/25 bg-sunset-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sunset-100">
            Booking flow
          </span>
          <span className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs text-white/60">
            {band?.name}
          </span>
        </div>

        <h1 className="font-display text-4xl text-white">Reserve a rehearsal slot</h1>
        <p className="max-w-2xl text-sm leading-7 text-white/65">
          Pick a date, inspect the shared windows for that day, and book the slot that works for everyone.
        </p>
      </Card>

      {error ? <Card className="border-rose-400/20 bg-rose-500/10 text-rose-100">{error}</Card> : null}
      {success ? <Card className="border-emerald-400/20 bg-emerald-500/10 text-emerald-100">{success}</Card> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Book session</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Use an available window</h2>
          </div>

          <form className="space-y-4" onSubmit={createBooking}>
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(event) => updateField('date', event.target.value)}
              required
            />

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="Start time"
                type="time"
                value={form.startTime}
                onChange={(event) => updateField('startTime', event.target.value)}
                required
              />
              <Input
                label="End time"
                type="time"
                value={form.endTime}
                onChange={(event) => updateField('endTime', event.target.value)}
                required
              />
            </div>

            <Input
              label="Studio cost"
              type="number"
              min="0"
              step="0.01"
              placeholder="120"
              value={form.studioCost}
              onChange={(event) => updateField('studioCost', event.target.value)}
              hint="Optional. If set, the booking response includes the split cost per person."
            />

            <div className="rounded-3xl border border-white/10 bg-white/6 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Preview</p>
              <p className="mt-2 text-sm text-white/70">
                {formatCurrency(form.studioCost || 0)} total with {band?.members?.length || 0} members will split to{' '}
                {formatCurrency(
                  form.studioCost && band?.members?.length ? Number(form.studioCost) / band.members.length : 0
                )}
                each.
              </p>
            </div>

            <Button type="submit" variant="warm" isLoading={saving} className="w-full">
              <CalendarCheck2 className="h-4 w-4" />
              Create booking
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <AvailabilityPreview
            title={`Shared windows for ${form.date}`}
            slots={commonSlots}
            emptyMessage={commonLoading ? 'Loading shared windows...' : 'No overlap for this day yet.'}
          />

          {suggestedSlots.length > 0 ? (
            <Card className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Quick pick</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Tap a slot to fill the form</h2>
              </div>

              <div className="flex flex-wrap gap-3">
                {suggestedSlots.map((slot) => (
                  <Button key={`${slot.startTime}-${slot.endTime}`} variant="secondary" onClick={() => useCommonWindow(slot)} className="text-xs">
                    <Ticket className="h-4 w-4" />
                    {slot.startTime} - {slot.endTime}
                  </Button>
                ))}
              </div>
            </Card>
          ) : null}

          <BookingList bookings={bookings} emptyMessage="No upcoming bookings yet." />
        </div>
      </div>
    </div>
  );
};