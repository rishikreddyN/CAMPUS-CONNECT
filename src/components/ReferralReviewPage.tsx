import { ArrowLeft, Check, ClipboardEdit, RotateCcw, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CampusCatalog } from '../utils/catalog';
import {
  createSuggestedSummary,
  submitReferral,
  type ReferralSubmission,
} from '../utils/referrals';

interface ReferralReviewPageProps {
  catalog: CampusCatalog | null;
  selectedCategoryIds: string[];
  selectedDepartmentIds: string[];
  onBackToRecommendations: () => void;
  onReferralCreated: (referral: ReferralSubmission) => void;
}

export function ReferralReviewPage({
  catalog,
  selectedCategoryIds,
  selectedDepartmentIds,
  onBackToRecommendations,
  onReferralCreated,
}: ReferralReviewPageProps) {
  const selectedCategories = selectedCategoryIds
    .map((id) => catalog?.supportCategories.find((category) => category.id === id))
    .filter((category): category is NonNullable<typeof category> => Boolean(category));
  const selectedDepartments = selectedDepartmentIds
    .map((id) => catalog?.departments.find((department) => department.id === id))
    .filter((department): department is NonNullable<typeof department> => Boolean(department));
  const categoryLabels = selectedCategories.map((category) => category.label);

  const suggestedSummaries = useMemo(
    () =>
      Object.fromEntries(
        selectedDepartments.map((department) => [
          department.id,
          createSuggestedSummary(categoryLabels, department),
        ]),
      ),
    [categoryLabels, selectedDepartments],
  );
  const [summaries, setSummaries] = useState<Record<string, string>>(
    suggestedSummaries,
  );
  const [consentGiven, setConsentGiven] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateSummary = (departmentId: string, summary: string) => {
    setSummaries((currentSummaries) => ({
      ...currentSummaries,
      [departmentId]: summary,
    }));
    setFormError('');
  };

  const restoreSummary = (departmentId: string) => {
    updateSummary(departmentId, suggestedSummaries[departmentId] ?? '');
  };

  const hasEmptySummary = selectedDepartments.some(
    (department) => !summaries[department.id]?.trim(),
  );
  const canCreateReferral =
    selectedDepartments.length > 0 && consentGiven && !hasEmptySummary;

  const handleCreateReferral = async () => {
    if (selectedDepartments.length === 0) {
      setFormError('Select at least one department before creating a referral.');
      return;
    }
    if (hasEmptySummary) {
      setFormError('Each selected department needs a referral summary.');
      return;
    }
    if (!consentGiven) {
      setFormError('Please confirm your consent before creating a referral.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const referral = await submitReferral({
        selectedCategoryIds,
        selectedDepartmentIds: selectedDepartments.map((department) => department.id),
        departmentSummaries: selectedDepartments.map((department) => ({
          departmentId: department.id,
          summary: summaries[department.id].trim(),
        })),
        consentGiven: true,
      });
      onReferralCreated(referral);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We could not create the demo referral. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-warm-cream py-10 md:py-16">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-10 px-page-margin">
        <button
          type="button"
          onClick={onBackToRecommendations}
          className="inline-flex w-fit items-center gap-2 rounded-sm font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to recommendations</span>
        </button>

        <section className="flex flex-col gap-6" aria-labelledby="referral-review-heading">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 font-label text-[13px] font-semibold tracking-[0.2px] text-forest-green">
              <span>Step 3 of 3</span>
              <span aria-hidden="true" className="h-px w-12 bg-sage" />
              <span className="text-light-on-surface-muted">Review and consent</span>
            </div>
            <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sage-tint">
              <div className="h-full w-full rounded-full bg-forest-green" />
            </div>
          </div>
          <div className="flex max-w-3xl flex-col gap-4">
            <h1
              id="referral-review-heading"
              className="font-display text-[34px] font-normal leading-[40px] tracking-[-0.25px] text-charcoal md:text-[52px] md:leading-[58px]"
            >
              Before we connect you, let&apos;s review.
            </h1>
            <p className="max-w-2xl font-body text-base leading-[27px] text-light-on-surface-muted md:text-lg md:leading-[30px]">
              Take a moment to review what you&apos;d like to share. You are in
              control of the information sent to each support team.
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-outline-variant bg-white p-5 md:p-6" aria-labelledby="review-context-heading">
          <h2 id="review-context-heading" className="font-title text-base font-semibold text-charcoal">
            Your selected support areas
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {categoryLabels.length > 0 ? categoryLabels.map((label) => (
              <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1.5 font-label text-sm font-semibold text-forest-green">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </span>
            )) : (
              <p className="font-body text-sm text-light-on-surface-muted">No valid support categories were selected.</p>
            )}
          </div>
        </section>

        {selectedDepartments.length > 0 ? (
          <section aria-labelledby="department-summaries-heading" className="flex flex-col gap-5">
            <div>
              <h2 id="department-summaries-heading" className="font-title text-xl font-semibold text-charcoal">
                Information for each selected department
              </h2>
              <p className="mt-1 font-body text-sm leading-[22px] text-light-on-surface-muted">
                Each team receives only the summary shown in its own card.
              </p>
            </div>
            {selectedDepartments.map((department) => (
              <article key={department.id} className="rounded-lg border border-outline-variant bg-white p-6 md:p-7">
                <div className="flex flex-col gap-2 border-b border-outline-variant pb-5">
                  <p className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">Sharing with</p>
                  <h3 className="font-title text-[22px] font-semibold leading-7 text-charcoal">{department.name}</h3>
                  <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">{department.description}</p>
                </div>
                <div className="mt-5">
                  <label htmlFor={`summary-${department.id}`} className="flex items-center gap-2 font-title text-base font-semibold text-charcoal">
                    <ClipboardEdit className="h-4 w-4 text-forest-green" aria-hidden="true" />
                    Referral summary
                  </label>
                  <textarea
                    id={`summary-${department.id}`}
                    rows={5}
                    value={summaries[department.id] ?? ''}
                    onChange={(event) => updateSummary(department.id, event.target.value)}
                    className="mt-3 w-full resize-y rounded border border-outline bg-light-surface-container-low px-4 py-3 font-body text-base leading-[26px] text-charcoal placeholder:text-light-on-surface-muted/70 focus:border-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                  <button
                    type="button"
                    onClick={() => restoreSummary(department.id)}
                    className="mt-3 inline-flex items-center gap-2 rounded-sm font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore suggested summary
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="rounded-lg border border-soft-peach bg-peach-tint p-6" role="status">
            <h2 className="font-title text-lg font-semibold text-charcoal">No departments are ready for review.</h2>
            <p className="mt-2 font-body text-sm leading-[22px] text-charcoal">Return to recommendations and select at least one department.</p>
          </section>
        )}

        <section className="rounded-lg border border-forest-green/30 bg-sage-tint p-5 md:p-6" aria-labelledby="consent-heading">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-green" aria-hidden="true" />
            <div>
              <h2 id="consent-heading" className="font-title text-base font-semibold text-charcoal">Your consent</h2>
              <p className="mt-1 font-body text-sm leading-[22px] text-charcoal">
                I understand that the information above will be shared with the university departments I selected, so they can respond to my request for support.
              </p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 font-body text-sm leading-[22px] text-charcoal">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(event) => {
                    setConsentGiven(event.target.checked);
                    setFormError('');
                  }}
                  className="mt-1 h-4 w-4 accent-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
                />
                <span>I agree to share these referral summaries with the selected departments.</span>
              </label>
            </div>
          </div>
        </section>

        {formError && (
          <p role="alert" className="rounded border border-soft-peach bg-peach-tint p-4 font-body text-sm text-charcoal">
            {formError}
          </p>
        )}

        <div className="flex flex-col gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">You can go back without sharing anything.</p>
          <button
            type="button"
            disabled={!canCreateReferral || submitting}
            onClick={handleCreateReferral}
            className="inline-flex items-center justify-center gap-2 rounded bg-forest-green px-6 py-3.5 font-label text-[15px] font-semibold text-white transition-colors duration-180 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream disabled:cursor-not-allowed disabled:bg-outline disabled:text-light-on-surface-muted"
          >
            {submitting ? 'Creating demo referral…' : 'Confirm and create referral'}
          </button>
        </div>
      </div>
    </main>
  );
}
