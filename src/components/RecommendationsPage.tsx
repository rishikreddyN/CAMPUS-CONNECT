import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CampusCatalog } from '../utils/catalog';
import { DepartmentRecommendationCard } from './DepartmentRecommendationCard';
import { buildDepartmentRecommendations } from '../utils/departmentRecommendations';

interface RecommendationsPageProps {
  catalog: CampusCatalog | null;
  catalogError?: string;
  selectedCategoryIds: string[];
  initialSelectedDepartmentIds?: string[];
  onBackToTriage: () => void;
  onContinue: (departmentIds: string[]) => void;
}

export function RecommendationsPage({
  catalog,
  catalogError,
  selectedCategoryIds,
  initialSelectedDepartmentIds = [],
  onBackToTriage,
  onContinue,
}: RecommendationsPageProps) {
  const recommendations = useMemo(
    () => (catalog ? buildDepartmentRecommendations(selectedCategoryIds, catalog) : []),
    [catalog, selectedCategoryIds],
  );
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<string[]>(
    initialSelectedDepartmentIds,
  );

  const selectedCategoryLabels = selectedCategoryIds
    .map((id) => catalog?.supportCategories.find((category) => category.id === id)?.label)
    .filter((label): label is string => Boolean(label));

  const toggleDepartment = (departmentId: string) => {
    setSelectedDepartmentIds((currentIds) =>
      currentIds.includes(departmentId)
        ? currentIds.filter((id) => id !== departmentId)
        : [...currentIds, departmentId],
    );
  };

  const handleContinue = () => {
    if (selectedDepartmentIds.length > 0) {
      onContinue(selectedDepartmentIds);
    }
  };

  return (
    <main className="flex-1 bg-warm-cream py-10 md:py-16">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-10 px-page-margin">
        <button
          type="button"
          onClick={onBackToTriage}
          className="inline-flex w-fit items-center gap-2 rounded-sm font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to support areas</span>
        </button>

        <section className="flex flex-col gap-6" aria-labelledby="recommendations-heading">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 font-label text-[13px] font-semibold tracking-[0.2px] text-forest-green">
              <span>Step 2 of 3</span>
              <span aria-hidden="true" className="h-px w-12 bg-sage" />
              <span className="text-light-on-surface-muted">Find the right place to start</span>
            </div>
            <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sage-tint">
              <div className="h-full w-2/3 rounded-full bg-forest-green" />
            </div>
          </div>
          <div className="flex max-w-3xl flex-col gap-4">
            <h1
              id="recommendations-heading"
              className="font-display text-[34px] font-normal leading-[40px] tracking-[-0.25px] text-charcoal md:text-[52px] md:leading-[58px]"
            >
              Here are some places that can help.
            </h1>
            <p className="max-w-2xl font-body text-base leading-[27px] text-light-on-surface-muted md:text-lg md:leading-[30px]">
              Based on the areas you&apos;ve selected, we&apos;ve found university teams
              that may be able to support you. You remain in control of what
              happens next.
            </p>
          </div>
        </section>

        <section aria-labelledby="selected-areas-heading" className="rounded-lg border border-outline-variant bg-white p-5 md:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="selected-areas-heading" className="font-title text-base font-semibold text-charcoal">
              Recommendations based on
            </h2>
            <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
              {selectedCategoryLabels.length > 0
                ? 'These are the support areas you selected in the previous step.'
                : 'No valid support areas were selected.'}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedCategoryLabels.length > 0 ? (
              selectedCategoryLabels.map((label) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1.5 font-label text-sm font-semibold text-forest-green">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </span>
              ))
            ) : (
              <span className="font-body text-sm text-light-on-surface-muted">Return to support areas to choose a category.</span>
            )}
          </div>
        </section>

        {catalogError ? (
          <section className="rounded-lg border border-soft-peach bg-peach-tint p-6" role="status">
            <h2 className="font-title text-lg font-semibold text-charcoal">Support catalog unavailable.</h2>
            <p className="mt-2 font-body text-sm leading-[22px] text-charcoal">{catalogError}</p>
          </section>
        ) : recommendations.length > 0 ? (
          <section aria-labelledby="department-list-heading" className="flex flex-col gap-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
              <div>
                <h2 id="department-list-heading" className="font-title text-xl font-semibold text-charcoal">
                  Suggested university teams
                </h2>
                <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                  Select one or more teams you would like to review next.
                </p>
              </div>
              <p className="font-label text-sm font-semibold text-forest-green" aria-live="polite">
                {selectedDepartmentIds.length} {selectedDepartmentIds.length === 1 ? 'department' : 'departments'} selected
              </p>
            </div>
            <div className="flex flex-col gap-4">
              {recommendations.map((recommendation) => (
                <DepartmentRecommendationCard
                  key={recommendation.department.id}
                  recommendation={recommendation}
                  matchedCategoryLabels={recommendation.matchedCategories
                    .map((id) => catalog?.supportCategories.find((category) => category.id === id)?.label)
                    .filter((label): label is string => Boolean(label))}
                  selected={selectedDepartmentIds.includes(recommendation.department.id)}
                  onToggle={toggleDepartment}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-soft-peach bg-peach-tint p-6" role="status">
            <h2 className="font-title text-lg font-semibold text-charcoal">We couldn&apos;t find a matching team yet.</h2>
            <p className="mt-2 font-body text-sm leading-[22px] text-charcoal">
              Choose a valid support area to see departments mapped to it. Your choices have not been submitted anywhere.
            </p>
          </section>
        )}

        <div className="flex flex-col gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-body text-sm text-light-on-surface-muted">
            <Lock className="h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />
            <span>Selecting a team does not contact or commit you to that department.</span>
          </p>
          <button
            type="button"
            disabled={selectedDepartmentIds.length === 0}
            onClick={handleContinue}
            className="inline-flex items-center justify-center gap-2 rounded bg-forest-green px-6 py-3.5 font-label text-[15px] font-semibold text-white transition-colors duration-180 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream disabled:cursor-not-allowed disabled:bg-outline disabled:text-light-on-surface-muted"
          >
            <span>Continue to review</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
