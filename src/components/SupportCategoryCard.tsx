import {
  Accessibility,
  BookOpen,
  BriefcaseBusiness,
  Check,
  Globe,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  House,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface TriageCategory {
  id: string;
  label: string;
  description: string;
}

const iconByCategoryId: Record<string, LucideIcon> = {
  financial_difficulties: Wallet,
  academic_difficulties: BookOpen,
  emotional_wellbeing: HeartHandshake,
  physical_health: HeartPulse,
  accommodation_issues: House,
  career_guidance: BriefcaseBusiness,
  accessibility_needs: Accessibility,
  harassment_or_ragging: ShieldCheck,
  social_isolation: Users,
  general_student_concerns: HandHeart,
  international_student_concerns: Globe,
};

interface SupportCategoryCardProps {
  category: TriageCategory;
  selected: boolean;
  onToggle: (categoryId: string) => void;
}

export function SupportCategoryCard({
  category,
  selected,
  onToggle,
}: SupportCategoryCardProps) {
  const Icon = iconByCategoryId[category.id] ?? HandHeart;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(category.id)}
      className={`group relative flex min-h-[176px] w-full flex-col items-start gap-5 rounded-lg border p-5 text-left transition-all duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream md:p-6 ${
        selected
          ? 'border-forest-green bg-forest-green text-white shadow-[0_8px_24px_rgba(23,61,53,0.14)]'
          : 'border-outline-variant bg-white text-charcoal hover:-translate-y-0.5 hover:border-sage hover:shadow-[0_8px_24px_rgba(37,43,41,0.07)]'
      }`}
    >
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-md ${
          selected
            ? 'bg-white/15 text-white'
            : 'bg-sage-tint text-forest-green group-hover:bg-peach-tint'
        }`}
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </span>

      <span className="flex flex-col gap-1.5 pr-7">
        <span className="font-title text-[17px] font-semibold leading-6">
          {category.label}
        </span>
        <span
          className={`font-body text-sm leading-[22px] ${
            selected ? 'text-white/80' : 'text-light-on-surface-muted'
          }`}
        >
          {category.description}
        </span>
      </span>

      <span
        className={`absolute right-5 top-5 flex h-6 w-6 items-center justify-center rounded-full border ${
          selected
            ? 'border-white bg-white text-forest-green'
            : 'border-outline-variant bg-white text-transparent group-hover:border-sage'
        }`}
        aria-hidden="true"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    </button>
  );
}
