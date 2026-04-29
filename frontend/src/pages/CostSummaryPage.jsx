import { useEffect, useState } from 'react';
import { Calculator, Users } from 'lucide-react';
import { BandSetupCard } from '../components/BandSetupCard';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { requestJson } from '../lib/api';
import { formatCurrency } from '../lib/schedule';

export const CostSummaryPage = () => {
  const { user } = useAuth();
  const [band, setBand] = useState(null);
  const [totalCost, setTotalCost] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadBand = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await requestJson('/bands/me');

        if (active) {
          setBand(response.band);
        }
      } catch (bandError) {
        if (active) {
          setError(bandError.message || 'Unable to load band details.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBand();

    return () => {
      active = false;
    };
  }, [user]);

  const calculateSplit = async (event) => {
    event.preventDefault();
    setCalculating(true);
    setError('');
    setSuccess('');

    try {
      const response = await requestJson(`/bands/${band._id}/cost-split?totalCost=${encodeURIComponent(totalCost)}`);
      setResult(response);
      setSuccess('Studio costs split successfully.');
    } catch (costError) {
      setError(costError.message || 'Unable to calculate cost split.');
    } finally {
      setCalculating(false);
    }
  };

  if (!loading && !band) {
    return (
      <div className="space-y-6 animate-fadeUp">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Cost summary</p>
          <h1 className="mt-2 font-display text-4xl text-white">Create a band first</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">
            Cost splitting uses the current band membership. Create or join a band before calculating shared expenses.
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
            Cost summary
          </span>
          <span className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs text-white/60">
            {band?.name}
          </span>
        </div>

        <h1 className="font-display text-4xl text-white">Split studio costs evenly</h1>
        <p className="max-w-2xl text-sm leading-7 text-white/65">
          Enter the total studio bill and the app will calculate the per-person amount for every band member.
        </p>
      </Card>

      {error ? <Card className="border-rose-400/20 bg-rose-500/10 text-rose-100">{error}</Card> : null}
      {success ? <Card className="border-emerald-400/20 bg-emerald-500/10 text-emerald-100">{success}</Card> : null}

      {loading ? (
        <Card>
          <Spinner label="Loading band" />
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Calculator</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Studio bill</h2>
            </div>

            <form className="space-y-4" onSubmit={calculateSplit}>
              <Input
                label="Total studio cost"
                type="number"
                min="0"
                step="0.01"
                placeholder="240"
                value={totalCost}
                onChange={(event) => setTotalCost(event.target.value)}
                required
              />

              <div className="rounded-3xl border border-white/10 bg-white/6 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-white/45">Band size</p>
                <p className="mt-2 text-3xl font-semibold text-white">{band?.members?.length || 0}</p>
                <p className="mt-2 text-sm text-white/55">All members share the cost equally.</p>
              </div>

              <Button type="submit" variant="warm" isLoading={calculating} className="w-full">
                <Calculator className="h-4 w-4" />
                Calculate split
              </Button>
            </form>
          </Card>

          <Card className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Result</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Per-person breakdown</h2>
            </div>

            {result ? (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/45">Total cost</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(result.totalCost)}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/45">Members</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{result.memberCount}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/45">Each pays</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(result.perPersonCost)}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {result.allocations?.map(({ member, amount }) => (
                    <div key={member._id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/6 px-4 py-3">
                      <div>
                        <p className="font-medium text-white">{member.name}</p>
                        <p className="text-sm text-white/45">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-white/70">
                        <Users className="h-4 w-4 text-sunset-200" />
                        {formatCurrency(amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 px-4 py-8 text-sm text-white/50">
                Enter a studio total to see the split.
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};