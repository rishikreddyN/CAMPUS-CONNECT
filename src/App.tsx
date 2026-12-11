import { useEffect, useState } from 'react';
import { FindSupportView } from './components/FindSupportView';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { RecommendationsPage } from './components/RecommendationsPage';
import { ReferralConfirmationPage } from './components/ReferralConfirmationPage';
import { ReferralReviewPage } from './components/ReferralReviewPage';
import { TrackReferralPage } from './components/TrackReferralPage';
import { TriagePage } from './components/TriagePage';
import type { SupportCategoryId } from './data/supportData';
import { fetchCatalog, type CampusCatalog } from './utils/catalog';
import type { ReferralSubmission } from './utils/referrals';

export default function App() {
  const [view, setView] = useState<AppView>(() =>
    window.location.pathname === '/triage' ? 'triage' : 'landing',
  );
  const [focusedCategory, setFocusedCategory] = useState<string | undefined>(undefined);
  const [catalog, setCatalog] = useState<CampusCatalog | null>(null);
  const [catalogError, setCatalogError] = useState('');
  const [triageCategoryIds, setTriageCategoryIds] = useState<string[]>([]);
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<string[]>([]);
  const [referral, setReferral] = useState<ReferralSubmission | null>(null);

  useEffect(() => {
    fetchCatalog()
      .then(setCatalog)
      .catch((error) => {
        setCatalogError(
          error instanceof Error
            ? error.message
            : 'Support catalog is unavailable. Start the backend and try again.',
        );
      });
  }, []);

  const handleNavigateLanding = (sectionId?: string) => {
    setView('landing');
    setFocusedCategory(undefined);
    window.history.pushState({}, '', '/');

    setTimeout(() => {
      if (!sectionId || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 30);
  };

  const handleNavigateFindSupport = (categoryId?: string) => {
    handleNavigateTriage(categoryId);
  };

  const handleNavigateTriage = (categoryId?: string) => {
    setFocusedCategory(categoryId);
    setView('triage');
    window.history.pushState({}, '', '/triage');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueTriage = (categoryIds: string[]) => {
    setTriageCategoryIds(categoryIds);
    setSelectedDepartmentIds([]);
    setView('recommendations');
    window.history.pushState({}, '', '/recommendations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueRecommendations = (departmentIds: string[]) => {
    setSelectedDepartmentIds(departmentIds);
    setView('referral-review');
    window.history.pushState({}, '', '/referral-review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReferralCreated = (createdReferral: ReferralSubmission) => {
    setReferral(createdReferral);
    setView('confirmation');
    window.history.pushState({}, '', '/referral-confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTracking = () => {
    setView('tracking');
    window.history.pushState({}, '', '/track-referral');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-warm-cream text-charcoal">
      <Header
        currentView={view}
        onNavigateLanding={handleNavigateLanding}
        onNavigateFindSupport={handleNavigateTriage}
      />

      {view === 'landing' ? (
        <LandingPage catalog={catalog} onStartSupport={handleNavigateTriage} />
      ) : view === 'triage' ? (
        <TriagePage
          catalog={catalog}
          catalogError={catalogError}
          initialCategoryId={focusedCategory}
          initialCategoryIds={triageCategoryIds}
          onBackToLanding={() => handleNavigateLanding('top')}
          onContinue={handleContinueTriage}
        />
      ) : view === 'recommendations' ? (
        <RecommendationsPage
          catalog={catalog}
          catalogError={catalogError}
          selectedCategoryIds={triageCategoryIds}
          initialSelectedDepartmentIds={selectedDepartmentIds}
          onBackToTriage={() => handleNavigateTriage()}
          onContinue={handleContinueRecommendations}
        />
      ) : view === 'referral-review' ? (
        <ReferralReviewPage
          catalog={catalog}
          selectedCategoryIds={triageCategoryIds}
          selectedDepartmentIds={selectedDepartmentIds}
          onBackToRecommendations={() => {
            setView('recommendations');
            window.history.pushState({}, '', '/recommendations');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onReferralCreated={handleReferralCreated}
        />
      ) : view === 'confirmation' && referral ? (
        <ReferralConfirmationPage
          catalog={catalog}
          referral={referral}
          onReturnHome={() => handleNavigateLanding('top')}
          onTrackReferral={handleNavigateTracking}
        />
      ) : view === 'tracking' ? (
        <TrackReferralPage onBackHome={() => handleNavigateLanding('top')} />
      ) : (
        <FindSupportView
          initialCategory={focusedCategory as SupportCategoryId | undefined}
          onBackToLanding={() => handleNavigateLanding('top')}
        />
      )}

      <Footer
        onNavigateLanding={handleNavigateLanding}
        onNavigateFindSupport={handleNavigateTriage}
      />
    </div>
  );
}
