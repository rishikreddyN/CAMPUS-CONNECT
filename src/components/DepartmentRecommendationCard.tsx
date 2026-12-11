import { Check, Clock3, Mail, ShieldCheck } from 'lucide-react';
import type { DepartmentRecommendation } from '../utils/departmentRecommendations';

interface DepartmentRecommendationCardProps {
  recommendation: DepartmentRecommendation;
  matchedCategoryLabels: string[];
  selected: boolean;
  onToggle: (departmentId: string) => void;
}

export function DepartmentRecommendationCard({
  recommendation,
  matchedCategoryLabels,
  selected,
  onToggle,
}: DepartmentRecommendationCardProps) {
  const { department } = recommendation;
  const categoryText = matchedCategoryLabels.join(' and ');

  return (
    <article
      className={`rounded-lg border bg-white p-6 transition-colors duration-180 md:p-7 ${
        selected ? 'border-forest-green' : 'border-outline-variant'
      }`}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-[0.08em] text-forest-green">
              <span>{recommendation.matchCount} matched support area{recommendation.matchCount === 1 ? '' : 's'}</span>
            </div>
            <h2 className="font-title text-[22px] font-semibold leading-7 text-charcoal">
              {department.name}
            </h2>
            <p className="max-w-2xl font-body text-base leading-[26px] text-light-on-surface-muted">
              {department.description}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={selected}
            onClick={() => onToggle(department.id)}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded px-5 py-3 font-label text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 ${
              selected
                ? 'bg-forest-green text-white hover:bg-primary-soft'
                : 'border border-forest-green bg-white text-forest-green hover:bg-sage-tint'
            }`}
          >
            {selected && <Check className="h-4 w-4" aria-hidden="true" />}
            <span>{selected ? 'Selected' : 'Select department'}</span>
          </button>
        </div>

        <div className="rounded-md bg-sage-tint/60 p-4">
          <p className="font-label text-sm font-semibold text-forest-green">
            Why this department was recommended
          </p>
          <p className="mt-1 font-body text-sm leading-[22px] text-charcoal">
            This department may help with your {categoryText}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" aria-label="Matched support categories">
          {matchedCategoryLabels.map((label) => (
            <span
              key={label}
              className="rounded-full border border-sage bg-white px-3 py-1.5 font-label text-xs font-semibold text-forest-green"
            >
              {label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-outline-variant pt-5 text-sm text-light-on-surface-muted md:grid-cols-3">
          <div className="flex items-start gap-2">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />
            <span>{department.contactEmail}</span>
          </div>
          <div className="flex items-start gap-2">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />
            <span>{department.operatingHours}</span>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" aria-hidden="true" />
            <span>{department.availability}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
