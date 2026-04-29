import { useEffect, useMemo, useState } from 'react';
import { Copy, Clock3, PlusCircle, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BandSetupCard } from '../components/BandSetupCard';
import { BookingList } from '../components/BookingList';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { AvailabilityPreview } from '../components/AvailabilityPreview';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { requestJson } from '../lib/api';
import { formatCurrency } from '../lib/schedule';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [band, setBand] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [commonSlots, setCommonSlots] = useState([]);
  const [copyMessage, setCopyMessage] = useState('');

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const bandResponse = await requestJson('/bands/me');
        const nextBand = bandResponse.band;

        if (!nextBand) {
          if (active) {
            setBand(null);
            setAvailability(null);
            setBookings([]);
            setCommonSlots([]);
          }
          return;
        }

        const [availabilityResponse, bookingsResponse, commonResponse] = await Promise.all([
          requestJson('/availability/me'),
          requestJson('/bookings/upcoming'),
          requestJson(`/bands/${nextBand._id}/common-availability`),
        ]);

        if (!active) {
          return;
        }

        setBand(nextBand);
        setAvailability(availabilityResponse.availability);
        setBookings(bookingsResponse.bookings || []);
        setCommonSlots(commonResponse.commonSlots || []);
      } catch (dashboardError) {
        if (active) {
          setError(dashboardError.message || 'Unable to load your dashboard.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [user]);

  const metrics = useMemo(() => {
    return [
      { label: 'Members', value: band?.members?.length || 0 },
      { label: 'Upcoming bookings', value: bookings.length },
      { label: 'Availability slots', value: availability?.slots?.length || 0 },
    ];
  }, [availability, band, bookings.length]);

  const copyInviteCode = async () => {
    if (!band?.inviteCode) {
      return;
    }

    await navigator.clipboard.writeText(band.inviteCode);
    setCopyMessage('Invite code copied.');
    window.setTimeout(() => setCopyMessage(''), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeUp">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="space-y-6 overflow-hidden border-white/10 bg-white/8 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-sunset-300/25 bg-sunset-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sunset-100">
              Dashboard
            </span>
            <span className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs text-white/60">
              {band ? band.name : 'No band linked yet'}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="space-y-4">
              <h1 className="font-display text-4xl leading-[0.95] text-white sm:text-5xl">
                {band ? 'Your rehearsal workspace is ready.' : 'Start by creating or joining a band.'}
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/65">
                {band
                  ? 'Check who is available, create bookings, and keep studio costs visible for every rehearsal.'
                  : 'Create a workspace, share an invite code with your members, and then start collecting weekly availability.'}
              </p>
            </div>

            {band ? (
              <div className="space-y-3 rounded-[28px] border border-white/10 bg-black/15 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Invite code</p>
                <div className="flex items-center gap-3">
                  <p className="font-mono text-lg tracking-[0.3em] text-sunset-100">{band.inviteCode}</p>
                  <Button variant="ghost" onClick={copyInviteCode} className="px-3 py-2 text-white/70 hover:text-white">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {copyMessage ? <p className="text-sm text-emerald-200">{copyMessage}</p> : null}
                <p className="text-sm text-white/55">Share this code with people who should join the band.</p>
              </div>
            ) : null}
          </div>

          {band ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div key={metric.label} className="rounded-3xl border border-white/10 bg-white/6 p-5">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/45">{metric.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{metric.value}</p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Link to="/availability" className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/12">
              <PlusCircle className="h-4 w-4" />
              Add availability
            </Link>
            <Link to="/bookings" className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/12">
              <Clock3 className="h-4 w-4" />
              Create booking
            </Link>
          </div>
        </Card>

        {band ? (
          <Card className="space-y-4 p-6 md:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Members</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Band roster</h2>
            </div>

            <div className="space-y-3">
              {band.members?.map((member) => (
                <div key={member._id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/6 px-4 py-3">
                  <div>
                    <p className="font-medium text-white">{member.name}</p>
                    <p className="text-sm text-white/45">{member.email}</p>
                  </div>
                  <Users className="h-4 w-4 text-sunset-200" />
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="space-y-4 p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Getting started</p>
            <h2 className="font-display text-3xl text-white">Set up the workspace</h2>
            <div className="space-y-3 text-sm leading-6 text-white/65">
              <p>1. Create a band or join with an invite code.</p>
              <p>2. Add weekly availability so the overlap checker has something to work with.</p>
              <p>3. Book the first rehearsal and split the studio bill.</p>
            </div>
          </Card>
        )}
      </section>

      {error ? <Card className="border-rose-400/20 bg-rose-500/10 text-rose-100">{error}</Card> : null}

      {loading ? (
        <Card>
          <Spinner label="Loading dashboard" />
        </Card>
      ) : band ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <AvailabilityPreview title="Shared rehearsal windows" slots={commonSlots} emptyMessage="No overlapping slots yet. Collect availability to unlock booking times." />
          <BookingList bookings={bookings} emptyMessage="No rehearsals booked yet." />
        </div>
      ) : (
        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Next step</p>
          <p className="text-white/70">Create or join a band to unlock shared availability, bookings, and studio cost splitting.</p>
          <BandSetupCard />
        </Card>
      )}
    </div>
  );
};