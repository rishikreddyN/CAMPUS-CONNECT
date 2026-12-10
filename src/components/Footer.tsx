import { Compass } from 'lucide-react';

interface FooterProps {
  onNavigateLanding: (sectionId?: string) => void;
  onNavigateFindSupport: () => void;
}

export function Footer({
  onNavigateLanding,
  onNavigateFindSupport,
}: FooterProps) {
  return (
    <footer className="bg-light-surface-container-low border-t border-outline-variant py-8">
      <div className="max-w-[1200px] mx-auto px-page-margin flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded bg-forest-green text-white flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Compass className="w-3.5 h-3.5" />
            </span>
            <span className="font-headline text-[24px] leading-8 text-charcoal">
              CampusBridge
            </span>
          </div>
          <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
            One conversation. The right support.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigateLanding('top');
            }}
            className="font-body text-sm text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 whitespace-nowrap"
          >
            Home
          </a>
          <a
            href="#our-approach"
            onClick={(e) => {
              e.preventDefault();
              onNavigateLanding('our-approach');
            }}
            className="font-body text-sm text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 whitespace-nowrap"
          >
            Our Approach
          </a>
          <a
            href="#support-categories"
            onClick={(e) => {
              e.preventDefault();
              onNavigateLanding('support-categories');
            }}
            className="font-body text-sm text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 whitespace-nowrap"
          >
            Support
          </a>
          <button
            type="button"
            onClick={onNavigateFindSupport}
            className="font-label text-[13px] font-medium text-forest-green hover:underline whitespace-nowrap cursor-pointer"
          >
            Find Support
          </button>
        </nav>
      </div>
    </footer>
  );
}
