import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CampusCatalog } from '../utils/catalog';
import { SelectionSummary } from './SelectionSummary';
import {
  SupportCategoryCard,
  type TriageCategory,
} from './SupportCategoryCard';

interface TriagePageProps {
  catalog: CampusCatalog | null;
  catalogError?: string;
  initialCategoryId?: string;
  initialCategoryIds?: string[];
  onBackToLanding: () => void;
  onContinue: (categoryIds: string[]) => void;
}

export function TriagePage({
  catalog,
  catalogError,
  initialCategoryId,
  initialCategoryIds = [],
  onBackToLanding,
  onContinue,
}: TriagePageProps) {
  const categories: TriageCategory[] = (catalog?.supportCategories ?? [])
    .filter((category) => Boolean(category?.id && category.label && category.description))
    .map(({ id, label, description }) => ({ id, label, description }));
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    initialCategoryId
      ? categories.some((category) => category.id === initialCategoryId)
        ? [initialCategoryId]
        : []
      : initialCategoryIds.filter((id) => categories.some((category) => category.id === id)),
  );

  const selectedCategories = useMemo(
    () =>
      selectedCategoryIds
        .map((id) => categories.find((category) => category.id === id))
        .filter((category): category is TriageCategory => Boolean(category)),
    [categories, selectedCategoryIds],
  );

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((currentIds) =>
      currentIds.includes(categoryId)
        ? currentIds.filter((id) => id !== categoryId)
        : [...currentIds, categoryId],
    );
  };

  const handleContinue = () => {
    if (selectedCategoryIds.length > 0) {
      onContinue(selectedCategoryIds);
    }
  };

  return (
    <main className="flex-1 bg-warm-cream py-10 md:py-16">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-10 px-page-margin">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex w-fit items-center gap-2 font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to CampusBridge overview</span>
        </button>

        <section className="flex flex-col gap-6" aria-labelledby="triage-heading">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 font-label text-[13px] font-semibold tracking-[0.2px] text-forest-green">
              <span>Step 1 of 3</span>
              <span aria-hidden="true" className="h-px w-12 bg-sage" />
              <span className="text-light-on-surface-muted">
                Tell us what you need
              </span>
            </div>
            <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sage-tint">
              <div className="h-full w-1/3 rounded-full bg-forest-green" />
            </div>
          </div>

          <div className="flex max-w-3xl flex-col gap-4">
            <h1
              id="triage-heading"
              className="font-display text-[34px] font-normal leading-[40px] tracking-[-0.25px] text-charcoal md:text-[52px] md:leading-[58px]"
            >
              Let&apos;s understand what you&apos;re going through.
            </h1>
            <p className="max-w-2xl font-body text-base leading-[27px] text-light-on-surface-muted md:text-lg md:leading-[30px]">
              Select the areas where you&apos;d like support. You can choose more
              than one. There&apos;s no need to explain everything perfectly — we&apos;ll
              help you find the right place to start.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
          <section aria-labelledby="category-heading" className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2
                id="category-heading"
                className="font-title text-xl font-semibold text-charcoal"
              >
                What would you like help with?
              </h2>
              <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                Choose every area that feels relevant right now.
              </p>
            </div>

            {catalogError ? (
              <p className="rounded-lg border border-soft-peach bg-peach-tint p-5 font-body text-sm text-charcoal">
                {catalogError}
              </p>
            ) : categories.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {categories.map((category) => (
                  <SupportCategoryCard
                    key={category.id}
                    category={category}
                    selected={selectedCategoryIds.includes(category.id)}
                    onToggle={toggleCategory}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-soft-peach bg-peach-tint p-5 font-body text-sm text-charcoal">
                Support categories are not available right now. Please return
                to the home page and try again.
              </p>
            )}
          </section>

          <div className="flex flex-col gap-4 lg:sticky lg:top-28">
            <SelectionSummary
              selectedCategories={selectedCategories}
              onRemove={toggleCategory}
            />
            <div className="rounded-lg border border-outline-variant bg-light-surface-container-low p-5">
              <div className="flex items-start gap-3">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-forest-green"
                  aria-hidden="true"
                />
                <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                  You can explore support without registering or sharing
                  personal details.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={selectedCategoryIds.length === 0}
              onClick={handleContinue}
              className="inline-flex items-center justify-center gap-2 rounded bg-forest-green px-6 py-3.5 font-label text-[15px] font-semibold text-white transition-colors duration-180 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream disabled:cursor-not-allowed disabled:bg-outline disabled:text-light-on-surface-muted"
            >
              <span>Continue to recommendations</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
