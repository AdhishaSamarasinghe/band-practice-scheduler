import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles, Waves } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Spinner } from '../components/Spinner';

export const AuthPage = () => {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!form.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Please enter a valid email address (example@domain.com).';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    if (mode === 'register') {
      if (!form.name.trim()) {
        errors.name = 'Full name is required.';
      }

      if (form.password !== form.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match. Please check and try again.';
      }
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    // Validate form
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
        navigate('/dashboard');
      } else {
        await register({ name: form.name, email: form.email, password: form.password });
        setSuccess('Account created successfully.');
        navigate('/dashboard');
      }
    } catch (submissionError) {
      setError(submissionError.message || 'Unable to authenticate.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(47,92,255,0.28),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(255,138,31,0.22),_transparent_22%),linear-gradient(180deg,_#07111f_0%,_#050816_100%)]" />
      <div className="absolute left-10 top-12 h-48 w-48 rounded-full bg-ink-400/20 blur-3xl animate-float" />
      <div className="absolute bottom-8 right-8 h-72 w-72 rounded-full bg-sunset-500/20 blur-3xl animate-float" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="space-y-8 animate-fadeUp">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/70 backdrop-blur-xl">
            <Waves className="h-4 w-4 text-sunset-200" />
            Practice coordination for bands that move fast
          </div>

          <div className="max-w-2xl space-y-6">
            <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Plan rehearsals, lock time, and split studio costs without the chaos.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-white/68">
              Band Pulse keeps availability, bookings, and cost sharing in one clean workspace so every member knows what is happening before the next rehearsal.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'JWT auth', text: 'Secure login and password hashing.' },
              { icon: Sparkles, title: 'Shared windows', text: 'See exactly where every member overlaps.' },
              { icon: Waves, title: 'Studio math', text: 'Split rehearsal costs in one click.' },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} className="space-y-3 bg-white/5 p-5">
                <Icon className="h-5 w-5 text-sunset-200" />
                <h2 className="text-base font-semibold text-white">{title}</h2>
                <p className="text-sm leading-6 text-white/60">{text}</p>
              </Card>
            ))}
          </div>
        </section>

        <Card className="animate-fadeUp border-white/10 bg-white/8 p-6 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Welcome back</p>
              <h2 className="mt-2 font-display text-3xl text-white">{mode === 'login' ? 'Sign in' : 'Create your account'}</h2>
            </div>
            <div className="rounded-3xl bg-white/10 p-4">
              <ShieldCheck className="h-6 w-6 text-ink-100" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-black/20 p-1">
            <Button variant={mode === 'login' ? 'primary' : 'ghost'} onClick={() => setMode('login')} className="w-full">
              Login
            </Button>
            <Button variant={mode === 'register' ? 'primary' : 'ghost'} onClick={() => setMode('register')} className="w-full">
              Register
            </Button>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            {mode === 'register' ? (
              <Input
                label="Full name"
                placeholder="Avery Stone"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                error={fieldErrors.name}
                required
              />
            ) : null}

            <Input
              label="Email"
              type="email"
              placeholder="band@example.com"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              error={fieldErrors.email}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              error={fieldErrors.password}
              required
            />

            {mode === 'register' ? (
              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
                error={fieldErrors.confirmPassword}
                required
              />
            ) : null}

            {error ? <p className="rounded-xl border border-rose-400/40 bg-gradient-to-r from-rose-500/15 to-rose-400/5 px-4 py-3 text-sm text-rose-200 backdrop-blur-sm">{error}</p> : null}
            {success ? <p className="rounded-xl border border-emerald-400/40 bg-gradient-to-r from-emerald-500/15 to-emerald-400/5 px-4 py-3 text-sm text-emerald-200 backdrop-blur-sm">{success}</p> : null}

            <Button type="submit" variant="warm" isLoading={submitting} className="mt-2 w-full">
              {mode === 'login' ? 'Sign in to dashboard' : 'Create account'}
            </Button>
          </form>

          {loading ? (
            <div className="mt-6">
              <Spinner label="Checking session" />
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
};