import { CheckCircle2, Clipboard, Home, Lock, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { CampusCatalog } from '../utils/catalog';
import type { ReferralSubmission } from '../utils/referrals';

interface ReferralConfirmationPageProps {
  catalog: CampusCatalog | null;
  referral: ReferralSubmission;
  onReturnHome: () => void;
  onTrackReferral: () => void;
}

export function ReferralConfirmationPage({
  catalog,
  referral,
  onReturnHome,
  onTrackReferral,
}: ReferralConfirmationPageProps) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const selectedCategoryIds = referral.selectedCategoryIds ?? [];
  const selectedDepartmentIds = referral.selectedDepartmentIds ?? [];
  const departmentSummaries = referral.departmentSummaries ?? [];
  const departmentNames = selectedDepartmentIds
    .map((id) => catalog?.departments.find((department) => department.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  const submittedAt = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(referral.createdAt));

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(referral.referenceId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="flex-1 bg-warm-cream py-16 md:py-24">
      <div className="mx-auto flex max-w-[760px] flex-col gap-8 px-page-margin">
        <section className="rounded-lg border border-outline-variant bg-white p-6 md:p-10">
          <CheckCircle2 className="h-12 w-12 text-forest-green" aria-hidden="true" />
          <p className="mt-6 font-label text-[13px] font-semibold tracking-[0.2px] text-forest-green">Submitted (Demo)</p>
          <h1 className="mt-2 font-display text-[36px] font-normal leading-[42px] text-charcoal md:text-[48px] md:leading-[54px]">
            Your next step starts here.
          </h1>
          <p className="mt-4 max-w-xl font-body text-base leading-[27px] text-light-on-surface-muted">
            Your simulated referral has been prepared with your consent. This prototype has not contacted a real university department.
          </p>

          <div className="mt-8 rounded-md bg-sage-tint p-5">
            <p className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">Referral reference</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <code className="font-mono text-xl font-semibold tracking-[0.08em] text-charcoal">{referral.referenceId}</code>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center justify-center gap-2 rounded border border-forest-green px-4 py-2 font-label text-sm font-semibold text-forest-green hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
              >
                <Clipboard className="h-4 w-4" aria-hidden="true" />
                {copied ? 'Copied' : 'Copy reference'}
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-md border border-soft-peach bg-peach-tint p-5">
            <p className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">Save this verification secret</p>
            <p className="mt-1 font-body text-sm leading-[22px] text-charcoal">You will need this separate secret with your reference to track this demo referral later. It will not be shown again after leaving this page.</p>
            <code className="mt-3 block break-all rounded bg-white px-3 py-2 font-mono text-sm text-charcoal">{referral.verificationSecret}</code>
          </div>

          <dl className="mt-7 grid gap-5 border-t border-outline-variant pt-6 sm:grid-cols-2">
            <div>
              <dt className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-light-on-surface-muted">Submitted</dt>
              <dd className="mt-1 font-body text-sm text-charcoal">{submittedAt}</dd>
            </div>
            <div>
              <dt className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-light-on-surface-muted">Status</dt>
              <dd className="mt-1 font-body text-sm text-charcoal">Submitted (Demo)</dd>
            </div>
          </dl>

          <div className="mt-7 border-t border-outline-variant pt-6">
            <h2 className="font-title text-base font-semibold text-charcoal">Selected departments</h2>
            <ul className="mt-2 flex flex-col gap-1 font-body text-sm leading-[22px] text-light-on-surface-muted">
              {departmentNames.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setShowDetails((current) => !current)}
              className="inline-flex items-center justify-center gap-2 rounded border border-forest-green px-5 py-3 font-label text-sm font-semibold text-forest-green hover:bg-sage-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {showDetails ? 'Hide referral details' : 'View referral details'}
            </button>
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center justify-center gap-2 rounded bg-forest-green px-5 py-3 font-label text-sm font-semibold text-white hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Return to CampusBridge home
            </button>
            <button
              type="button"
              onClick={onTrackReferral}
              className="inline-flex items-center justify-center gap-2 rounded border border-forest-green px-5 py-3 font-label text-sm font-semibold text-forest-green hover:bg-sage-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
            >
              Track this referral
            </button>
          </div>

          {showDetails && (
            <div className="mt-5 rounded-md border border-outline-variant bg-light-surface-container-low p-4" aria-label="Referral details">
              <p className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">Stored demo details</p>
              <dl className="mt-3 grid gap-3 font-body text-sm leading-[22px] text-light-on-surface-muted">
                <div>
                  <dt className="font-semibold text-charcoal">Category IDs</dt>
                  <dd>{selectedCategoryIds.join(', ') || 'None'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-charcoal">Department IDs</dt>
                  <dd>{selectedDepartmentIds.join(', ') || 'None'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-charcoal">Department summaries</dt>
                  <dd>{departmentSummaries.length} approved department-specific summary{departmentSummaries.length === 1 ? '' : 'ies'}</dd>
                </div>
              </dl>
              <p className="mt-4 font-body text-sm leading-[22px] text-light-on-surface-muted">
                This referral is held only in the current in-memory demo state.
              </p>
            </div>
          )}
        </section>

        <p className="flex items-start gap-2 font-body text-sm leading-[22px] text-light-on-surface-muted">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />
          <span>No real email was sent and no university department has been contacted.</span>
        </p>
      </div>
    </main>
  );
}
