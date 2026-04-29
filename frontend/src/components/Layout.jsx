import { Link, NavLink, Outlet } from 'react-router-dom';
import { CalendarClock, DollarSign, Drum, LogOut, MenuSquare, Gauge } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Gauge },
  { to: '/availability', label: 'Availability', icon: CalendarClock },
  { to: '/bookings', label: 'Bookings', icon: Drum },
  { to: '/cost-summary', label: 'Cost Summary', icon: DollarSign },
];

export const Layout = () => {
  const { logout, user } = useAuth();

  const bandName = user?.band?.name || 'No band yet';
  const inviteCode = user?.band?.inviteCode || null;

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(47,92,255,0.28),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(255,138,31,0.22),_transparent_24%),linear-gradient(180deg,_#07111f_0%,_#050816_100%)]" />
      <div className="absolute left-[-4rem] top-24 h-72 w-72 rounded-full bg-ink-500/20 blur-3xl animate-float" />
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-sunset-500/18 blur-3xl animate-float" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="mb-4">
          <Card className="flex flex-col gap-4 border-white/8 bg-white/6 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ink-100 to-sunset-200 text-ink-950 shadow-glow">
                <MenuSquare className="h-6 w-6" />
              </div>
              <div>
                <Link to="/dashboard" className="font-display text-2xl tracking-tight text-white">
                  Band Pulse
                </Link>
                <p className="text-sm text-white/60">Coordinate practice, availability, bookings, and shared costs.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-2">
                <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">Band</p>
                <p className="text-sm font-medium text-white">{bandName}</p>
              </div>
              {inviteCode ? (
                <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-2">
                  <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">Invite Code</p>
                  <p className="font-mono text-sm tracking-[0.24em] text-sunset-100">{inviteCode}</p>
                </div>
              ) : null}
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-2">
                <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">Signed in</p>
                <p className="text-sm font-medium text-white">{user?.name}</p>
              </div>
              <Button variant="ghost" onClick={logout} className="px-3 py-2 text-white/80 hover:text-white">
                <LogOut className="h-4 w-4" />
                Log out
              </Button>
            </div>
          </Card>
        </header>

        <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-4 lg:h-fit">
            <Card className="space-y-3 p-4">
              <p className="px-2 text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Workspace</p>
              <nav className="flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
                {navItems.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      [
                        'flex min-w-[150px] items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition lg:min-w-0',
                        isActive
                          ? 'border-ink-100/70 bg-ink-100 text-ink-950 shadow-glow'
                          : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white',
                      ].join(' ')
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </Card>
          </aside>

          <main className="min-w-0 pb-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};