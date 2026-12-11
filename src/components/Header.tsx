import { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';

export type AppView =
  | 'landing'
  | 'find-support'
  | 'triage'
  | 'recommendations'
  | 'referral-review'
  | 'confirmation'
  | 'tracking';

interface HeaderProps {
  currentView: AppView;
  onNavigateLanding: (sectionId?: string) => void;
  onNavigateFindSupport: () => void;
}

export function Header({
  currentView,
  onNavigateLanding,
  onNavigateFindSupport,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateLanding(sectionId);
  };

  const handleFindSupportClick = () => {
    setMobileMenuOpen(false);
    onNavigateFindSupport();
  };

  return (
    <header className="sticky top-0 z-30 bg-warm-cream border-b border-outline-variant">
      <div className="max-w-[1200px] mx-auto px-page-margin h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('top');
          }}
          className="inline-flex items-center gap-2.5 text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm whitespace-nowrap shrink-0"
        >
          <span
            className="w-8 h-8 rounded bg-forest-green text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Compass className="w-4 h-4" />
          </span>
          <span className="font-headline text-[24px] leading-8 text-charcoal tracking-tight whitespace-nowrap shrink-0">
            CampusBridge
          </span>
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('top');
            }}
            className={`font-label text-[15px] leading-5 font-semibold tracking-[0.1px] transition-colors duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm whitespace-nowrap shrink-0 ${
              currentView === 'landing'
                ? 'text-charcoal hover:text-forest-green'
                : 'text-light-on-surface-muted hover:text-forest-green'
            }`}
          >
            Home
          </a>
          <a
            href="#our-approach"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('our-approach');
            }}
            className="font-label text-[15px] leading-5 font-semibold tracking-[0.1px] text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm whitespace-nowrap shrink-0"
          >
            Our Approach
          </a>
          <a
            href="#support-categories"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('support-categories');
            }}
            className="font-label text-[15px] leading-5 font-semibold tracking-[0.1px] text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm whitespace-nowrap shrink-0"
          >
            Support
          </a>
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('privacy');
            }}
            className="font-label text-[15px] leading-5 font-semibold tracking-[0.1px] text-light-on-surface-muted hover:text-forest-green transition-colors duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm whitespace-nowrap shrink-0"
          >
            Privacy
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleFindSupportClick}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-forest-green text-white font-label text-[15px] leading-5 font-semibold tracking-[0.1px] transition-colors duration-180 ease-out hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream whitespace-nowrap shrink-0 cursor-pointer"
          >
            Find Support
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded border border-outline-variant bg-white text-charcoal transition-colors duration-180 ease-out hover:bg-sage-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-outline-variant bg-light-surface-container-low"
        >
          <nav
            aria-label="Mobile navigation"
            className="max-w-[1200px] mx-auto px-page-margin py-6 flex flex-col gap-4"
          >
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('top');
              }}
              className="font-label text-[15px] font-semibold text-charcoal py-1.5"
            >
              Home
            </a>
            <a
              href="#our-approach"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('our-approach');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-muted py-1.5"
            >
              Our Approach
            </a>
            <a
              href="#support-categories"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('support-categories');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-muted py-1.5"
            >
              Support
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('privacy');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-muted py-1.5"
            >
              Privacy
            </a>
            <button
              type="button"
              onClick={handleFindSupportClick}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-forest-green text-white font-label text-[15px] font-semibold text-center cursor-pointer"
            >
              Find Support
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
