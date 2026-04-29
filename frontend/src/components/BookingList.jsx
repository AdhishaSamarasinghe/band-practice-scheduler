import { CalendarClock, Users } from 'lucide-react';
import { Card } from './Card';
import { DAY_LABELS, formatDateLabel, formatTime, formatCurrency } from '../lib/schedule';

export const BookingList = ({ bookings = [], emptyMessage = 'No bookings yet.' }) => {
  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Bookings</p>
        <h3 className="mt-2 text-xl font-semibold text-white">Upcoming sessions</h3>
      </div>

      {bookings.length > 0 ? (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div key={booking._id} className="grid gap-3 rounded-2xl border border-white/10 bg-white/6 p-4 md:grid-cols-[1.2fr_0.8fr_0.8fr_auto] md:items-center">
              <div>
                <p className="font-medium text-white">{formatDateLabel(booking.date)}</p>
                <p className="text-sm text-white/50">{formatTime(booking.startTime)} - {formatTime(booking.endTime)}</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <CalendarClock className="h-4 w-4 text-sunset-200" />
                {DAY_LABELS[booking.dayOfWeek] || 'Day'}
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Users className="h-4 w-4 text-sunset-200" />
                {booking.members?.length || 0} members
              </div>
              <div className="text-right text-sm text-white/70">
                {booking.studioCost ? (
                  <>
                    <p>{formatCurrency(booking.studioCost)}</p>
                    <p className="text-xs text-white/45">{formatCurrency(booking.costPerPerson)} each</p>
                  </>
                ) : (
                  <p className="text-white/45">No cost set</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-white/50">
          {emptyMessage}
        </div>
      )}
    </Card>
  );
};