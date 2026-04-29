import { useState } from 'react';
import { Users, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestJson } from '../lib/api';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';

export const BandSetupCard = ({ onSuccess }) => {
  const { refreshUser } = useAuth();
  const [mode, setMode] = useState('create');
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (mode === 'create') {
        await requestJson('/bands', {
          method: 'POST',
          body: { name },
        });
        setMessage('Band created. Invite code is ready in the header.');
      } else {
        await requestJson('/bands/join', {
          method: 'POST',
          body: { inviteCode },
        });
        setMessage('Joined the band successfully.');
      }

      setName('');
      setInviteCode('');
      await refreshUser();

      if (onSuccess) {
        onSuccess();
      }
    } catch (submissionError) {
      setError(submissionError.message || 'Unable to update band membership.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Band management</p>
          <h2 className="mt-2 font-display text-3xl text-white">Create or join your band</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
            Keep everyone in one rehearsal workspace, share availability, and coordinate sessions from a single place.
          </p>
        </div>
        <div className="hidden rounded-3xl bg-white/8 p-4 text-white/70 md:block">
          <Users className="h-6 w-6 text-sunset-200" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant={mode === 'create' ? 'primary' : 'secondary'}
          onClick={() => setMode('create')}
          className="justify-start"
        >
          <Users className="h-4 w-4" />
          Create band
        </Button>
        <Button
          variant={mode === 'join' ? 'primary' : 'secondary'}
          onClick={() => setMode('join')}
          className="justify-start"
        >
          <Ticket className="h-4 w-4" />
          Join band
        </Button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === 'create' ? (
          <Input
            label="Band name"
            placeholder="The Night Signals"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        ) : (
          <Input
            label="Invite code"
            placeholder="A1B2C3"
            value={inviteCode}
            onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
            required
          />
        )}

        {error ? <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}
        {message ? <p className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{message}</p> : null}

        <Button type="submit" isLoading={loading} variant="warm" className="w-full">
          {mode === 'create' ? 'Create band' : 'Join band'}
        </Button>
      </form>
    </Card>
  );
};