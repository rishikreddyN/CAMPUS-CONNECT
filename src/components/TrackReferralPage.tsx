import { ArrowLeft, Check, Clock3, Lock, Search } from 'lucide-react';
import { useState } from 'react';
import { trackReferral, type TrackingResponse } from '../utils/referrals';

interface TrackReferralPageProps {
  onBackHome: () => void;
}

const statuses = ['Submitted', 'Under Review', 'In Progress', 'Resolved'] as const;

export function TrackReferralPage({ onBackHome }: TrackReferralPageProps) {
  const [referenceId, setReferenceId] = useState('');
  const [verificationSecret, setVerificationSecret] = useState('');
  const [tracking, setTracking] = useState<TrackingResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setTracking(null);
    setLoading(true);
    try {
      setTracking(await trackReferral(referenceId.trim().toUpperCase(), verificationSecret.trim()));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not verify those details.',
      );
    } finally {
      setLoading(false);
    }
  };

  const activeStatusIndex = tracking ? statuses.indexOf(tracking.status) : -1;

  return (
    <main className="flex-1 bg-warm-cream py-10 md:py-16">
      <div className="mx-auto flex max-w-[820px] flex-col gap-8 px-page-margin">
        <button type="button" onClick={onBackHome} className="inline-flex w-fit items-center gap-2 rounded-sm font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to CampusBridge home
        </button>
        <section className="flex flex-col gap-4">
          <p className="font-label text-[13px] font-semibold tracking-[0.2px] text-forest-green">Private referral tracking</p>
          <h1 className="font-display text-[36px] font-normal leading-[42px] text-charcoal md:text-[50px] md:leading-[56px]">Check your referral status.</h1>
          <p className="max-w-2xl font-body text-base leading-[27px] text-light-on-surface-muted">Enter the reference and separate verification secret you received after creating your demo referral.</p>
        </section>

        <form onSubmit={handleSubmit} className="rounded-lg border border-outline-variant bg-white p-6 md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="tracking-reference" className="font-title text-sm font-semibold text-charcoal">Referral reference</label>
              <input id="tracking-reference" required value={referenceId} onChange={(event) => setReferenceId(event.target.value)} placeholder="CB-2026-A8F31K" className="mt-2 w-full rounded border border-outline bg-light-surface-container-low px-4 py-3 font-mono text-sm uppercase text-charcoal focus:border-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20" />
            </div>
            <div>
              <label htmlFor="tracking-secret" className="font-title text-sm font-semibold text-charcoal">Verification secret</label>
              <input id="tracking-secret" required type="password" value={verificationSecret} onChange={(event) => setVerificationSecret(event.target.value)} className="mt-2 w-full rounded border border-outline bg-light-surface-container-low px-4 py-3 font-mono text-sm text-charcoal focus:border-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="mt-6 inline-flex items-center justify-center gap-2 rounded bg-forest-green px-6 py-3.5 font-label text-[15px] font-semibold text-white hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green disabled:cursor-not-allowed disabled:bg-outline disabled:text-light-on-surface-muted">
            <Search className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Checking…' : 'Check status'}
          </button>
        </form>

        {error && <p role="alert" className="rounded border border-soft-peach bg-peach-tint p-4 font-body text-sm text-charcoal">{error}</p>}

        {tracking && (
          <section className="rounded-lg border border-outline-variant bg-white p-6 md:p-8" aria-live="polite">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">Submitted (Demo)</p>
                <h2 className="mt-1 font-title text-2xl font-semibold text-charcoal">{tracking.status}</h2>
                <p className="mt-1 font-body text-sm text-light-on-surface-muted">Created {new Date(tracking.createdAt).toLocaleString()}</p>
              </div>
              <Lock className="h-5 w-5 text-forest-green" aria-hidden="true" />
            </div>
            <div className="mt-7 grid gap-3 md:grid-cols-4">
              {statuses.map((status, index) => (
                <div key={status} className={`rounded p-3 text-center font-label text-xs font-semibold ${index <= activeStatusIndex ? 'bg-sage-tint text-forest-green' : 'bg-light-surface-container-low text-light-on-surface-muted'}`}>
                  {index <= activeStatusIndex && <Check className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />}
                  {status}
                </div>
              ))}
            </div>
            <div className="mt-7 border-t border-outline-variant pt-5">
              <h3 className="font-title text-base font-semibold text-charcoal">Selected departments</h3>
              <ul className="mt-2 flex flex-col gap-1 font-body text-sm text-light-on-surface-muted">
                {tracking.departments.map((department) => <li key={department.id}>{department.name}</li>)}
              </ul>
              <p className="mt-5 flex items-start gap-2 font-body text-sm leading-[22px] text-light-on-surface-muted"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />This is a simulated prototype status. No department has been contacted.</p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
