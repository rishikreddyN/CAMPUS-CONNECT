import { ArrowLeft, ArrowRight, Lock, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CampusCatalog } from '../utils/catalog';
import { analyzeStudentMessage, type AiAnalysisData } from '../utils/aiTriage';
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
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState<AiAnalysisData | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [followUpRounds, setFollowUpRounds] = useState(0);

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

  const handleAnalyze = async () => {
    if (!message.trim() || analyzing || followUpRounds >= 2 && analysis?.requiresFollowUp) return;
    setAnalyzing(true);
    setAnalysisError('');
    try {
      const result = await analyzeStudentMessage(message.trim());
      setAnalysis(result);
      setFollowUpRounds((rounds) => rounds + (result.requiresFollowUp ? 1 : 0));
      if (result.identifiedCategories.length > 0) {
        setSelectedCategoryIds(result.identifiedCategories.map((category) => category.id));
      }
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'AI analysis is unavailable. You can use manual selection.');
    } finally {
      setAnalyzing(false);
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

        <section className="rounded-lg border border-forest-green/25 bg-white p-5 md:p-6" aria-labelledby="ai-analysis-heading">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-5 w-5 shrink-0 text-forest-green" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 id="ai-analysis-heading" className="font-title text-xl font-semibold text-charcoal">Tell us what&apos;s been happening.</h2>
              <p className="mt-1 max-w-2xl font-body text-sm leading-[22px] text-light-on-surface-muted">You don&apos;t need to know which department to contact. Just tell us what&apos;s going on, in your own words.</p>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={5}
                maxLength={4000}
                placeholder="Describe what you're experiencing. You can mention more than one concern..."
                className="mt-4 w-full resize-y rounded border border-outline bg-light-surface-container-low px-4 py-3 font-body text-base leading-[26px] text-charcoal placeholder:text-light-on-surface-muted/70 focus:border-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
              />
              {analysis?.requiresFollowUp && analysis.followUpQuestion && followUpRounds <= 2 && (
                <p className="mt-3 rounded bg-sage-tint px-4 py-3 font-body text-sm leading-[22px] text-charcoal" role="status">{analysis.followUpQuestion}</p>
              )}
              {analysis?.urgentGuidance && (
                <p className="mt-3 rounded border border-soft-peach bg-peach-tint px-4 py-3 font-body text-sm leading-[22px] text-charcoal" role="alert">{analysis.urgentGuidance}</p>
              )}
              {analysisError && <p className="mt-3 rounded border border-soft-peach bg-peach-tint px-4 py-3 font-body text-sm text-charcoal" role="status">{analysisError}</p>}
              <button type="button" disabled={!message.trim() || analyzing || (followUpRounds >= 2 && Boolean(analysis?.requiresFollowUp))} onClick={handleAnalyze} className="mt-4 inline-flex items-center justify-center gap-2 rounded bg-forest-green px-5 py-3 font-label text-sm font-semibold text-white hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green disabled:cursor-not-allowed disabled:bg-outline disabled:text-light-on-surface-muted">
                {analyzing ? 'Understanding what support might help…' : analysis ? 'Analyze again' : 'Analyze my message'}
              </button>
              {analysis && !analysis.urgentGuidance && <p className="mt-3 font-body text-xs leading-5 text-light-on-surface-muted">These are suggestions only. You remain in control and can edit the support areas below.</p>}
            </div>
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
                Choose every area that feels relevant right now. You can edit any suggestions from the analysis above.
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
