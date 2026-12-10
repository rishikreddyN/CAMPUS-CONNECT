import { useState } from 'react';
import { FindSupportView } from './components/FindSupportView';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { type SupportCategoryId } from './data/supportData';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [focusedCategory, setFocusedCategory] = useState<
    SupportCategoryId | undefined
  >(undefined);

  const handleNavigateLanding = (sectionId?: string) => {
    setView('landing');
    setFocusedCategory(undefined);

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

  const handleNavigateFindSupport = (categoryId?: SupportCategoryId) => {
    setFocusedCategory(categoryId);
    setView('find-support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-warm-cream text-charcoal">
      <Header
        currentView={view}
        onNavigateLanding={handleNavigateLanding}
        onNavigateFindSupport={() => handleNavigateFindSupport()}
      />

      {view === 'landing' ? (
        <LandingPage onStartSupport={handleNavigateFindSupport} />
      ) : (
        <FindSupportView
          initialCategory={focusedCategory}
          onBackToLanding={() => handleNavigateLanding('top')}
        />
      )}

      <Footer
        onNavigateLanding={handleNavigateLanding}
        onNavigateFindSupport={() => handleNavigateFindSupport()}
      />
    </div>
  );
}
