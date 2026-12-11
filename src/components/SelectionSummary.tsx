import { X } from 'lucide-react';
import type { TriageCategory } from './SupportCategoryCard';

interface SelectionSummaryProps {
  selectedCategories: TriageCategory[];
  onRemove: (categoryId: string) => void;
}

export function SelectionSummary({
  selectedCategories,
  onRemove,
}: SelectionSummaryProps) {
  const count = selectedCategories.length;

  return (
    <aside
      aria-labelledby="selection-summary-heading"
      className="rounded-lg border border-outline-variant bg-white p-5 md:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="selection-summary-heading"
          className="font-title text-base font-semibold text-charcoal"
        >
          Your support areas
        </h2>
        <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
          {count > 0
            ? `You\'ve selected ${count} ${count === 1 ? 'area' : 'areas'} of support.`
            : 'Your selected areas will appear here.'}
        </p>
      </div>

      {count > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" aria-live="polite">
          {selectedCategories.map((category) => (
            <span
              key={category.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1.5 font-label text-sm font-semibold text-forest-green"
            >
              <span>{category.label}</span>
              <button
                type="button"
                onClick={() => onRemove(category.id)}
                aria-label={`Remove ${category.label}`}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-forest-green/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </aside>
  );
}
