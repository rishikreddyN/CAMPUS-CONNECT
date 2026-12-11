import {
  ArrowRight,
  BookOpen,
  Eye,
  HeartHandshake,
  Home,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import {
  HERO_IMAGE_URL,
  STORY_IMAGE_URL,
} from '../data/supportData';
import type { CampusCatalog } from '../utils/catalog';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  catalog: CampusCatalog | null;
  onStartSupport: (categoryId?: string) => void;
}

function CategoryIcon({ categoryId }: { categoryId: string }) {
  switch (categoryId) {
    case 'academic_difficulties':
      return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    case 'financial_difficulties':
      return <Wallet className="w-5 h-5" aria-hidden="true" />;
    case 'emotional_wellbeing':
    case 'physical_health':
      return <HeartHandshake className="w-5 h-5" aria-hidden="true" />;
    case 'accommodation_issues':
      return <Home className="w-5 h-5" aria-hidden="true" />;
    case 'social_isolation':
      return <Users className="w-5 h-5" aria-hidden="true" />;
    case 'accessibility_needs':
    case 'harassment_or_ragging':
      return <ShieldCheck className="w-5 h-5" aria-hidden="true" />;
    default:
      return <Users className="w-5 h-5" aria-hidden="true" />;
  }
}

export function LandingPage({ catalog, onStartSupport }: LandingPageProps) {
  return (
    <main className="flex-1">
      {/* 2. HERO — THE STUDENT'S PROBLEM */}
      <section
        aria-labelledby="hero-heading"
        className="py-12 md:py-24 border-b border-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-forest-green">
              One conversation. The right support.
            </span>

            <h1
              id="hero-heading"
              className="font-display text-[32px] leading-[38px] tracking-[-0.25px] md:text-[56px] md:leading-[62px] md:tracking-[-0.5px] font-normal text-charcoal text-balance"
            >
              Sometimes, life at university gets complicated.
            </h1>

            <p className="font-body text-[18px] leading-[30px] text-light-on-surface-muted max-w-prose text-pretty">
              Academic pressure. Financial worries. Personal challenges. Knowing
              where to turn shouldn&apos;t be another problem.
            </p>

            <div className="pt-2 flex flex-col gap-4">
              <h2 className="font-headline text-[24px] leading-8 font-normal text-forest-green text-balance">
                You don&apos;t have to figure it out alone.
              </h2>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartSupport()}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-forest-green text-white font-label text-[15px] leading-5 font-semibold tracking-[0.1px] transition-colors duration-180 ease-out hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Find My Support</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <p className="font-body text-sm leading-[22px] text-light-on-surface-muted flex items-center gap-2">
                  <Lock
                    className="w-4 h-4 text-forest-green shrink-0"
                    aria-hidden="true"
                  />
                  <span>No registration required to explore support.</span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ResilientImage
              src={HERO_IMAGE_URL}
              alt="A university student sitting thoughtfully at a sunlit wooden library table with a notebook and ceramic mug"
              variant="hero"
            />
          </div>
        </div>
      </section>

      {/* 3. THE STORY — WE LISTEN */}
      <section
        id="our-approach"
        aria-labelledby="story-heading"
        className="py-12 md:py-24 bg-white border-b border-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <ResilientImage
              src={STORY_IMAGE_URL}
              alt="Two people having a calm, supportive conversation in a sunlit university common room"
              variant="story"
            />
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col gap-6">
            <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-forest-green">
              We Listen
            </span>

            <h2
              id="story-heading"
              className="font-headline text-[28px] leading-[34px] tracking-[-0.2px] md:text-[40px] md:leading-[48px] md:tracking-[-0.25px] font-normal text-charcoal text-balance"
            >
              Every situation is different.
            </h2>

            <div className="flex flex-col gap-4 max-w-prose">
              <p className="font-body text-[18px] leading-[30px] text-light-on-surface-muted text-pretty">
                University support systems often expect you to already know
                which department handles your concern—whether that&apos;s an
                academic advisor, financial aid office, or student wellbeing
                team. When everything feels overwhelming at once, translating
                your life into administrative categories only adds stress.
              </p>
              <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
                CampusBridge lets you describe what is happening in your own
                words. There are no rigid forms to guess your way through and no
                judgment—just a calm, private space to explore the university
                services built to help.
              </p>
            </div>

            <blockquote className="pt-4 border-t border-outline-variant">
              <p className="font-headline text-[24px] leading-8 font-normal text-charcoal italic">
                &ldquo;One conversation. The right support.&rdquo;
              </p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS — THREE STEPS */}
      <section
        aria-labelledby="how-it-works-heading"
        className="py-12 md:py-24 bg-warm-cream border-b border-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-page-margin flex flex-col gap-8">
          <div className="max-w-2xl flex flex-col gap-2">
            <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-forest-green">
              How It Works
            </span>
            <h2
              id="how-it-works-heading"
              className="font-headline text-[28px] leading-[34px] tracking-[-0.2px] md:text-[40px] md:leading-[48px] md:tracking-[-0.25px] font-normal text-charcoal text-balance"
            >
              A calmer path from uncertainty to action.
            </h2>
          </div>

          <div className="relative pt-4">
            {/* Desktop connecting line */}
            <div
              className="hidden lg:block absolute top-11 left-[calc(16.666%-16px)] right-[calc(16.666%-16px)] h-px bg-sage"
              aria-hidden="true"
            />

            <ol className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
              {/* Step 1 */}
              <li className="flex flex-col gap-4 relative">
                <div className="flex items-center gap-4">
                  <span className="relative z-10 w-14 h-14 rounded-full bg-white border border-sage text-forest-green font-headline text-[24px] leading-8 flex items-center justify-center shrink-0 tabular-nums">
                    01
                  </span>
                  <div
                    className="lg:hidden flex-1 h-px bg-sage"
                    aria-hidden="true"
                  />
                </div>
                <div className="bg-white border border-outline-variant rounded-md p-8 flex-1 flex flex-col gap-2">
                  <h3 className="font-title text-[20px] leading-7 font-semibold tracking-[-0.1px] text-charcoal">
                    Tell us what&apos;s happening.
                  </h3>
                  <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
                    Share what you are facing in plain language—whether it is a
                    missed deadline, rent anxiety, or feeling burnt out.
                  </p>
                </div>
              </li>

              {/* Step 2 */}
              <li className="flex flex-col gap-4 relative">
                <div className="flex items-center gap-4">
                  <span className="relative z-10 w-14 h-14 rounded-full bg-sage-tint border border-sage text-forest-green font-headline text-[24px] leading-8 flex items-center justify-center shrink-0 tabular-nums">
                    02
                  </span>
                  <div
                    className="lg:hidden flex-1 h-px bg-sage"
                    aria-hidden="true"
                  />
                </div>
                <div className="bg-white border border-outline-variant rounded-md p-8 flex-1 flex flex-col gap-2">
                  <h3 className="font-title text-[20px] leading-7 font-semibold tracking-[-0.1px] text-charcoal">
                    Discover the right support.
                  </h3>
                  <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
                    See which university departments, advisors, and practical
                    resources match your situation—clearly explained without
                    jargon.
                  </p>
                </div>
              </li>

              {/* Step 3 */}
              <li className="flex flex-col gap-4 relative">
                <div className="flex items-center gap-4">
                  <span className="relative z-10 w-14 h-14 rounded-full bg-peach-tint border border-soft-peach text-charcoal font-headline text-[24px] leading-8 flex items-center justify-center shrink-0 tabular-nums">
                    03
                  </span>
                  <div
                    className="lg:hidden flex-1 h-px bg-sage"
                    aria-hidden="true"
                  />
                </div>
                <div className="bg-white border border-outline-variant rounded-md p-8 flex-1 flex flex-col gap-2">
                  <h3 className="font-title text-[20px] leading-7 font-semibold tracking-[-0.1px] text-charcoal">
                    Take your next step.
                  </h3>
                  <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
                    Review your options at your own pace, decide what you want
                    to share, and connect directly with the team that can help.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 5. SUPPORT CATEGORIES */}
      <section
        id="support-categories"
        aria-labelledby="categories-heading"
        className="py-12 md:py-24 bg-light-surface-container-low border-b border-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-page-margin flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 flex flex-col gap-2">
              <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-forest-green">
                Support Categories
              </span>
              <h2
                id="categories-heading"
                className="font-headline text-[28px] leading-[34px] tracking-[-0.2px] md:text-[40px] md:leading-[48px] md:tracking-[-0.25px] font-normal text-charcoal text-balance"
              >
                Whatever you&apos;re carrying, there is a team for it.
              </h2>
            </div>
            <p className="lg:col-span-5 font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
              Explore the kinds of university support CampusBridge helps you
              navigate. Many students face overlapping challenges—and
              that&apos;s completely normal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {(catalog?.supportCategories ?? []).map((category, index) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onStartSupport(category.id)}
                className="text-left h-full bg-white border border-outline-variant rounded-md p-8 flex flex-col gap-4 transition-colors duration-180 ease-out hover:border-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-11 h-11 rounded flex items-center justify-center shrink-0 ${
                      index % 2 === 0
                        ? 'bg-sage-tint text-forest-green'
                        : 'bg-peach-tint text-charcoal'
                    }`}
                  >
                    <CategoryIcon categoryId={category.id} />
                  </div>
                  <div>
                    <h3 className="font-title text-[20px] leading-7 font-semibold tracking-[-0.1px] text-charcoal group-hover:text-forest-green transition-colors">
                      {category.label}
                    </h3>
                    <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                      University support and guidance
                    </p>
                  </div>
                </div>
                <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty flex-1">
                  {category.description}
                </p>
                <span className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-forest-green group-hover:underline">
                  <span>Explore {category.label.toLowerCase()}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}

            {/* Not Sure Where You Fit? */}
            <article className="h-full bg-sage-tint border border-sage rounded-md p-8 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-[20px] leading-7 font-semibold tracking-[-0.1px] text-forest-green">
                  Not sure which applies?
                </h3>
                <p className="font-body text-base leading-[26px] text-charcoal text-pretty">
                  You don&apos;t need to pick a category before you start.
                  Describe what&apos;s going on, and we&apos;ll help map the
                  right options.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onStartSupport()}
                  className="inline-flex items-center gap-2 font-label text-[15px] leading-5 font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm cursor-pointer whitespace-nowrap"
                >
                  <span>Explore your options</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6. PRIVACY AND TRUST */}
      <section
        id="privacy"
        aria-labelledby="privacy-heading"
        className="py-12 md:py-24 bg-forest-green text-white"
      >
        <div className="max-w-[1200px] mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-soft-peach">
              Privacy &amp; Consent
            </span>
            <h2
              id="privacy-heading"
              className="font-headline text-[28px] leading-[34px] tracking-[-0.2px] md:text-[40px] md:leading-[48px] md:tracking-[-0.25px] font-normal text-white text-balance"
            >
              Nothing is shared without your say-so.
            </h2>
            <p className="font-body text-[18px] leading-[30px] text-sage-tint text-pretty">
              Asking for help requires trust. CampusBridge is designed so you
              remain in full control of your story from start to finish.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-primary-soft border border-sage rounded-md p-8 flex flex-col gap-2">
              <Eye className="w-5 h-5 text-soft-peach" aria-hidden="true" />
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-white">
                Review every selection
              </h3>
              <p className="font-body text-sm leading-[22px] text-sage-tint text-pretty">
                Before anything leaves your screen, you see the exact support
                departments suggested and review every detail.
              </p>
            </div>

            <div className="bg-primary-soft border border-sage rounded-md p-8 flex flex-col gap-2">
              <ShieldCheck
                className="w-5 h-5 text-soft-peach"
                aria-hidden="true"
              />
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-white">
                You decide what to share
              </h3>
              <p className="font-body text-sm leading-[22px] text-sage-tint text-balance">
                Choose what information to include—or simply read department
                guidance privately without sending a referral.
              </p>
            </div>

            <div className="bg-primary-soft border border-sage rounded-md p-8 flex flex-col gap-2 sm:col-span-2">
              <UserCheck
                className="w-5 h-5 text-soft-peach"
                aria-hidden="true"
              />
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-white">
                No automatic or hidden referrals
              </h3>
              <p className="font-body text-sm leading-[22px] text-sage-tint text-pretty">
                Your situation is never forwarded to tutors, faculties, or
                external teams behind the scenes. Every connection happens only
                with your explicit consent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CTA */}
      <section
        aria-labelledby="final-cta-heading"
        className="py-16 md:py-24 bg-warm-cream"
      >
        <div className="max-w-[800px] mx-auto px-page-margin text-center flex flex-col items-center gap-6">
          <h2
            id="final-cta-heading"
            className="font-headline text-[28px] leading-[34px] tracking-[-0.2px] md:text-[40px] md:leading-[48px] md:tracking-[-0.25px] font-normal text-charcoal text-balance"
          >
            A clearer next step starts with a conversation.
          </h2>
          <p className="font-body text-[18px] leading-[30px] text-light-on-surface-muted max-w-prose text-pretty">
            Take a quiet moment to explore what your university can offer—no
            registration required.
          </p>
          <button
            type="button"
            onClick={() => onStartSupport()}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-forest-green text-white font-label text-[15px] leading-5 font-semibold tracking-[0.1px] transition-colors duration-180 ease-out hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Find My Support</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </main>
  );
}
