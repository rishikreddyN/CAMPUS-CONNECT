import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  Lock,
  Mail,
  MapPin,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  matchSupportDepartments,
  STARTER_SCENARIOS,
  SUPPORT_CATEGORIES,
  SUPPORT_DEPARTMENTS,
  type SupportCategoryId,
} from '../data/supportData';

type FinderStep = 'describe' | 'discover' | 'review';
type NextStepMode = 'private' | 'referral';

interface SavedSession {
  step: FinderStep;
  story: string;
  selectedCategories: SupportCategoryId[];
  selectedDeptIds: string[];
  mode: NextStepMode;
  preferredName: string;
  email: string;
  studentId: string;
  includeStoryInReferral: boolean;
  referralNote: string;
  submittedRef: {
    referenceCode: string;
    submittedAt: string;
    departmentNames: string[];
    preferredName: string;
    email: string;
  } | null;
}

const STORAGE_KEY = 'campusbridge_session_v1';

interface FindSupportViewProps {
  initialCategory?: SupportCategoryId;
  onBackToLanding: () => void;
}

export function FindSupportView({
  initialCategory,
  onBackToLanding,
}: FindSupportViewProps) {
  const [step, setStep] = useState<FinderStep>(() => {
    if (initialCategory) return 'discover';
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedSession>;
        if (parsed.step) return parsed.step;
      }
    } catch {
      // ignore storage errors
    }
    return 'describe';
  });

  const [story, setStory] = useState<string>(() => {
    if (initialCategory) return '';
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedSession>;
        return parsed.story ?? '';
      }
    } catch {
      // ignore
    }
    return '';
  });

  const [selectedCategories, setSelectedCategories] = useState<
    SupportCategoryId[]
  >(() => {
    if (initialCategory) return [initialCategory];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedSession>;
        return parsed.selectedCategories ?? [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [selectedDeptIds, setSelectedDeptIds] = useState<string[]>(() => {
    if (initialCategory) {
      return SUPPORT_DEPARTMENTS.filter(
        (d) => d.categoryId === initialCategory
      ).map((d) => d.id);
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedSession>;
        return parsed.selectedDeptIds ?? [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [mode, setMode] = useState<NextStepMode>('private');
  const [showAllTeams, setShowAllTeams] = useState(false);
  const [expandedGuidance, setExpandedGuidance] = useState<
    Record<string, boolean>
  >({});
  const [stepError, setStepError] = useState<string>('');

  // Step 3 referral form fields
  const [preferredName, setPreferredName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [includeStoryInReferral, setIncludeStoryInReferral] = useState(true);
  const [referralNote, setReferralNote] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [formError, setFormError] = useState('');
  const [copiedPlan, setCopiedPlan] = useState(false);
  const [submittedRef, setSubmittedRef] =
    useState<SavedSession['submittedRef']>(null);

  // Hydrate remaining persisted fields when not coming from a specific category click
  useEffect(() => {
    if (initialCategory) {
      setSelectedCategories([initialCategory]);
      const matchingIds = SUPPORT_DEPARTMENTS.filter(
        (d) => d.categoryId === initialCategory
      ).map((d) => d.id);
      setSelectedDeptIds(matchingIds);
      setStep('discover');
      setShowAllTeams(false);
      setSubmittedRef(null);
      return;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedSession>;
        if (parsed.mode) setMode(parsed.mode);
        if (parsed.preferredName) setPreferredName(parsed.preferredName);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.studentId) setStudentId(parsed.studentId);
        if (typeof parsed.includeStoryInReferral === 'boolean') {
          setIncludeStoryInReferral(parsed.includeStoryInReferral);
        }
        if (parsed.referralNote) setReferralNote(parsed.referralNote);
        if (parsed.submittedRef) setSubmittedRef(parsed.submittedRef);
      }
    } catch {
      // ignore
    }
  }, [initialCategory]);

  // Persist session locally
  useEffect(() => {
    try {
      const payload: SavedSession = {
        step,
        story,
        selectedCategories,
        selectedDeptIds,
        mode,
        preferredName,
        email,
        studentId,
        includeStoryInReferral,
        referralNote,
        submittedRef,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota issues
    }
  }, [
    step,
    story,
    selectedCategories,
    selectedDeptIds,
    mode,
    preferredName,
    email,
    studentId,
    includeStoryInReferral,
    referralNote,
    submittedRef,
  ]);

  const matchedResults = useMemo(
    () => matchSupportDepartments(story, selectedCategories),
    [story, selectedCategories]
  );

  const displayedResults = useMemo(() => {
    if (!showAllTeams) return matchedResults;
    const matchedIds = new Set(matchedResults.map((r) => r.department.id));
    const remaining = SUPPORT_DEPARTMENTS.filter(
      (d) => !matchedIds.has(d.id)
    ).map((department) => ({
      department,
      reasons: [`Other campus service · ${department.teamLabel}`],
      score: 0,
    }));
    return [...matchedResults, ...remaining];
  }, [matchedResults, showAllTeams]);

  const selectedDepartments = useMemo(
    () => SUPPORT_DEPARTMENTS.filter((d) => selectedDeptIds.includes(d.id)),
    [selectedDeptIds]
  );

  const toggleCategory = (id: SupportCategoryId) => {
    setStepError('');
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleDepartment = (id: string) => {
    setSelectedDeptIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFindMatches = () => {
    if (!story.trim() && selectedCategories.length === 0) {
      setStepError(
        'Please share a sentence about what is going on, or choose an area below so we can suggest relevant teams.'
      );
      return;
    }
    setStepError('');
    const results = matchSupportDepartments(story, selectedCategories);
    if (selectedDeptIds.length === 0 && results.length > 0) {
      setSelectedDeptIds(results.slice(0, 2).map((r) => r.department.id));
    }
    if (!referralNote.trim() && story.trim()) {
      setReferralNote(story.trim());
    }
    setStep('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToReview = () => {
    if (selectedDeptIds.length === 0) {
      setStepError(
        'Select at least one support team below to review options or prepare a private plan.'
      );
      return;
    }
    setStepError('');
    if (!referralNote.trim() && story.trim()) {
      setReferralNote(story.trim());
    }
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyPrivatePlan = async () => {
    const lines = [
      'CampusBridge — Personal Support Plan',
      '------------------------------------',
      ...selectedDepartments.flatMap((dept) => [
        '',
        `${dept.name} (${dept.teamLabel})`,
        `Location: ${dept.location}`,
        `Hours: ${dept.hours}`,
        `Email: ${dept.contactEmail}`,
        `Response time: ${dept.responseTime}`,
        'Immediate steps:',
        ...dept.privateGuidance.map((g) => `- ${g}`),
      ]),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2500);
    } catch {
      setCopiedPlan(false);
    }
  };

  const handleSubmitReferral = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!preferredName.trim()) {
      setFormError('Please enter your preferred name so the team knows how to address you.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setFormError('Please enter a valid email address where the support team can reply.');
      return;
    }
    if (!consentChecked) {
      setFormError(
        'Please confirm that you have reviewed the selected teams and consent to sharing these details.'
      );
      return;
    }

    const code = `CB-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());

    setSubmittedRef({
      referenceCode: code,
      submittedAt: now,
      departmentNames: selectedDepartments.map((d) => d.name),
      preferredName: preferredName.trim(),
      email: email.trim(),
    });
  };

  const handleClearSession = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setStory('');
    setSelectedCategories([]);
    setSelectedDeptIds([]);
    setMode('private');
    setPreferredName('');
    setEmail('');
    setStudentId('');
    setIncludeStoryInReferral(true);
    setReferralNote('');
    setConsentChecked(false);
    setFormError('');
    setStepError('');
    setSubmittedRef(null);
    setStep('describe');
  };

  const stepIndex = step === 'describe' ? 1 : step === 'discover' ? 2 : 3;

  return (
    <main className="flex-1 bg-warm-cream py-10 md:py-16">
      <div className="max-w-[1000px] mx-auto px-page-margin flex flex-col gap-8">
        {/* Top Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 font-label text-sm font-semibold text-forest-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to CampusBridge overview</span>
          </button>

          {(story.trim() ||
            selectedCategories.length > 0 ||
            selectedDeptIds.length > 0 ||
            submittedRef) && (
            <button
              type="button"
              onClick={handleClearSession}
              className="inline-flex items-center gap-1.5 font-label text-sm font-medium text-light-on-surface-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green rounded-sm cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear private session</span>
            </button>
          )}
        </div>

        {/* Calm Header & 3-Step Pathway */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-[13px] leading-[18px] font-medium tracking-[0.2px] text-forest-green">
              Private Support Navigator
            </span>
            <h1 className="font-headline text-[32px] leading-[38px] md:text-[44px] md:leading-[50px] tracking-[-0.25px] text-charcoal text-balance">
              {step === 'describe' && "Tell us what's happening in your own words."}
              {step === 'discover' && 'Support teams matched to your situation.'}
              {step === 'review' && 'Review your selection and choose your next step.'}
            </h1>
            <p className="font-body text-base leading-[26px] text-light-on-surface-muted text-pretty">
              {step === 'describe' &&
                'No registration required. Nothing leaves your screen unless you explicitly choose to send an introduction in step three.'}
              {step === 'discover' &&
                'Read department guidance privately, or select the teams you would like to include in your next step.'}
              {step === 'review' &&
                'Keep a private action plan for yourself, or prepare a confidential introduction with only the details you choose to share.'}
            </p>
          </div>

          {/* Connected Stepper */}
          <nav
            aria-label="Support finder steps"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <button
              type="button"
              onClick={() => {
                setStepError('');
                setStep('describe');
              }}
              className={`text-left p-4 rounded-md border transition-colors duration-180 flex items-center gap-3 cursor-pointer ${
                step === 'describe'
                  ? 'bg-white border-forest-green text-charcoal'
                  : 'bg-light-surface-container-low border-outline-variant text-light-on-surface-muted hover:border-sage'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full font-headline text-base flex items-center justify-center shrink-0 tabular-nums border ${
                  step === 'describe'
                    ? 'bg-forest-green text-white border-forest-green'
                    : stepIndex > 1
                      ? 'bg-sage-tint text-forest-green border-sage'
                      : 'bg-white text-charcoal border-outline-variant'
                }`}
              >
                01
              </span>
              <span className="font-label text-sm font-semibold whitespace-nowrap truncate">
                Tell us what&apos;s happening
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (story.trim() || selectedCategories.length > 0) {
                  setStepError('');
                  setStep('discover');
                }
              }}
              disabled={!story.trim() && selectedCategories.length === 0}
              className={`text-left p-4 rounded-md border transition-colors duration-180 flex items-center gap-3 ${
                step === 'discover'
                  ? 'bg-white border-forest-green text-charcoal cursor-pointer'
                  : story.trim() || selectedCategories.length > 0
                    ? 'bg-light-surface-container-low border-outline-variant text-light-on-surface-muted hover:border-sage cursor-pointer'
                    : 'bg-light-surface-container-low border-outline-variant text-light-on-surface-muted opacity-60 cursor-not-allowed'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full font-headline text-base flex items-center justify-center shrink-0 tabular-nums border ${
                  step === 'discover'
                    ? 'bg-forest-green text-white border-forest-green'
                    : stepIndex > 2
                      ? 'bg-sage-tint text-forest-green border-sage'
                      : 'bg-white text-charcoal border-outline-variant'
                }`}
              >
                02
              </span>
              <span className="font-label text-sm font-semibold whitespace-nowrap truncate">
                Discover the right support
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (selectedDeptIds.length > 0) {
                  setStepError('');
                  setStep('review');
                }
              }}
              disabled={selectedDeptIds.length === 0}
              className={`text-left p-4 rounded-md border transition-colors duration-180 flex items-center gap-3 ${
                step === 'review'
                  ? 'bg-white border-forest-green text-charcoal cursor-pointer'
                  : selectedDeptIds.length > 0
                    ? 'bg-light-surface-container-low border-outline-variant text-light-on-surface-muted hover:border-sage cursor-pointer'
                    : 'bg-light-surface-container-low border-outline-variant text-light-on-surface-muted opacity-60 cursor-not-allowed'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full font-headline text-base flex items-center justify-center shrink-0 tabular-nums border ${
                  step === 'review'
                    ? 'bg-forest-green text-white border-forest-green'
                    : 'bg-white text-charcoal border-outline-variant'
                }`}
              >
                03
              </span>
              <span className="font-label text-sm font-semibold whitespace-nowrap truncate">
                Take your next step
              </span>
            </button>
          </nav>
        </section>

        {/* STEP 1: DESCRIBE */}
        {step === 'describe' && (
          <section className="bg-white border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="student-story"
                className="font-title text-[18px] leading-[26px] font-semibold text-charcoal"
              >
                What has been weighing on you lately?
              </label>
              <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                Write as much or as little as feels comfortable—whether it is
                missed deadlines, financial strain, housing tension, or feeling
                overwhelmed.
              </p>
              <textarea
                id="student-story"
                rows={5}
                value={story}
                onChange={(e) => {
                  setStory(e.target.value);
                  setStepError('');
                }}
                placeholder="For example: I fell behind on coursework after a difficult couple of weeks and I'm worried about how it affects my grades and rent..."
                className="mt-2 w-full rounded border border-outline bg-light-surface-container-low px-4 py-3 font-body text-base leading-[26px] text-charcoal placeholder:text-light-on-surface-muted/70 focus:outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
              />
            </div>

            {/* Starter Examples */}
            <div className="flex flex-col gap-2.5">
              <span className="font-label text-sm font-medium text-light-on-surface-muted">
                Or start with a common situation:
              </span>
              <div className="flex flex-wrap gap-2">
                {STARTER_SCENARIOS.map((scenario) => (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => {
                      setStory(scenario.text);
                      if (!selectedCategories.includes(scenario.categoryId)) {
                        setSelectedCategories((prev) => [
                          ...prev,
                          scenario.categoryId,
                        ]);
                      }
                      setStepError('');
                    }}
                    className="px-3.5 py-2 rounded border border-outline-variant bg-light-surface-container-low hover:bg-sage-tint hover:border-sage text-sm font-label font-medium text-charcoal transition-colors duration-180 cursor-pointer whitespace-nowrap"
                  >
                    {scenario.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Overlapping Areas */}
            <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-base font-semibold text-charcoal">
                  Optional: highlight areas that overlap
                </span>
                <span className="font-body text-sm text-light-on-surface-muted">
                  Many situations touch more than one area—select any that feel
                  relevant, or leave blank.
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUPPORT_CATEGORIES.map((cat) => {
                  const active = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded border text-sm font-label font-semibold transition-colors duration-180 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-forest-green text-white border-forest-green'
                          : 'bg-white text-charcoal border-outline-variant hover:border-sage'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{cat.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {stepError && (
              <p
                role="alert"
                className="p-3.5 rounded bg-peach-tint border border-soft-peach text-sm font-body text-charcoal"
              >
                {stepError}
              </p>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="font-body text-sm text-light-on-surface-muted flex items-center gap-2">
                <Lock className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                <span>Private to this browser until you decide what to share.</span>
              </p>

              <button
                type="button"
                onClick={handleFindMatches}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded bg-forest-green text-white font-label text-[15px] font-semibold transition-colors duration-180 ease-out hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Discover matching support</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: DISCOVER */}
        {step === 'discover' && (
          <section className="flex flex-col gap-6">
            {/* Summary of what we're matching against */}
            <div className="bg-light-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-medium text-forest-green">
                  Showing support options for
                </span>
                <p className="font-body text-sm text-charcoal line-clamp-2">
                  {story.trim()
                    ? `"${story.trim()}"`
                    : selectedCategories
                        .map(
                          (id) =>
                            SUPPORT_CATEGORIES.find((c) => c.id === id)?.title
                        )
                        .filter(Boolean)
                        .join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAllTeams((prev) => !prev)}
                  className="px-4 py-2 rounded border border-outline-variant bg-white text-sm font-label font-semibold text-charcoal hover:border-sage transition-colors cursor-pointer whitespace-nowrap"
                >
                  {showAllTeams
                    ? 'Show matched teams only'
                    : `Browse all ${SUPPORT_DEPARTMENTS.length} teams`}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('describe')}
                  className="px-4 py-2 rounded border border-outline-variant bg-white text-sm font-label font-semibold text-forest-green hover:border-forest-green transition-colors cursor-pointer whitespace-nowrap"
                >
                  Edit description
                </button>
              </div>
            </div>

            {stepError && (
              <p
                role="alert"
                className="p-3.5 rounded bg-peach-tint border border-soft-peach text-sm font-body text-charcoal"
              >
                {stepError}
              </p>
            )}

            {/* Matched Department Cards */}
            <div className="flex flex-col gap-4">
              {displayedResults.map(({ department, reasons }) => {
                const isSelected = selectedDeptIds.includes(department.id);
                const isExpanded = !!expandedGuidance[department.id];

                return (
                  <article
                    key={department.id}
                    className={`bg-white border rounded-md p-6 md:p-8 flex flex-col gap-5 transition-colors duration-180 ${
                      isSelected ? 'border-forest-green' : 'border-outline-variant'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        {/* Clean unboxed text metadata */}
                        <div className="flex flex-wrap items-center gap-2 text-xs font-label font-medium text-forest-green">
                          <span>{department.teamLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-light-on-surface-muted">
                            {reasons[0]}
                          </span>
                        </div>
                        <h2 className="font-title text-[20px] leading-7 font-semibold text-charcoal">
                          {department.name}
                        </h2>
                        <p className="font-body text-base leading-[26px] text-light-on-surface-muted max-w-prose">
                          {department.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          toggleDepartment(department.id);
                          setStepError('');
                        }}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded font-label text-sm font-semibold transition-colors duration-180 shrink-0 whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-forest-green text-white hover:bg-primary-soft'
                            : 'bg-sage-tint text-forest-green border border-sage hover:bg-forest-green hover:text-white'
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
                        <span>
                          {isSelected ? 'Selected for next step' : 'Include this team'}
                        </span>
                      </button>
                    </div>

                    {/* Practical Info Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-outline-variant text-sm text-light-on-surface-muted">
                      <div className="flex items-start gap-2">
                        <Clock
                          className="w-4 h-4 text-forest-green shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{department.responseTime}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="w-4 h-4 text-forest-green shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{department.location}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail
                          className="w-4 h-4 text-forest-green shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{department.contactEmail}</span>
                      </div>
                    </div>

                    {/* Private Self-Help Guidance Toggle */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGuidance((prev) => ({
                            ...prev,
                            [department.id]: !prev[department.id],
                          }))
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-2 font-label text-sm font-semibold text-forest-green hover:underline cursor-pointer"
                      >
                        <span>
                          {isExpanded
                            ? 'Hide private guidance & confidentiality details'
                            : 'Read private guidance & confidentiality details'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="mt-4 p-5 rounded bg-light-surface-container-low border border-outline-variant flex flex-col gap-4">
                          <div>
                            <h3 className="font-title text-sm font-semibold text-charcoal mb-2">
                              What you can do right now (no referral needed)
                            </h3>
                            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-sm leading-[22px] text-light-on-surface-muted">
                              {department.privateGuidance.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="pt-3 border-t border-outline-variant flex flex-col gap-1 text-sm">
                            <span className="font-semibold text-charcoal">
                              Privacy policy for this team
                            </span>
                            <span className="text-light-on-surface-muted">
                              {department.confidentialityNote}
                            </span>
                            <span className="text-light-on-surface-muted">
                              Hours: {department.hours}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Bottom Action Bar */}
            <div className="bg-white border border-outline-variant rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-mono tabular-nums text-sm font-medium px-3 py-1.5 rounded bg-sage-tint text-forest-green">
                  {selectedDeptIds.length}{' '}
                  {selectedDeptIds.length === 1 ? 'team' : 'teams'} selected
                </span>
                <span className="font-body text-sm text-light-on-surface-muted">
                  Review your options privately or prepare an introduction.
                </span>
              </div>
              <button
                type="button"
                onClick={handleProceedToReview}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded bg-forest-green text-white font-label text-[15px] font-semibold hover:bg-primary-soft transition-colors duration-180 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Review &amp; choose next step</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: REVIEW & CONSENT */}
        {step === 'review' && (
          <section className="flex flex-col gap-6">
            {/* Selected Teams Summary */}
            <div className="bg-white border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-title text-[20px] leading-7 font-semibold text-charcoal">
                  Your selected support teams ({selectedDepartments.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setStep('discover')}
                  className="font-label text-sm font-semibold text-forest-green hover:underline cursor-pointer whitespace-nowrap"
                >
                  Adjust team selection
                </button>
              </div>

              <div className="divide-y divide-outline-variant border-t border-b border-outline-variant">
                {selectedDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-label font-medium text-forest-green">
                        {dept.teamLabel} · {dept.responseTime}
                      </div>
                      <div className="font-title text-base font-semibold text-charcoal">
                        {dept.name}
                      </div>
                      <div className="text-sm text-light-on-surface-muted">
                        {dept.location} · {dept.contactEmail}
                      </div>
                    </div>
                    {selectedDepartments.length > 1 && (
                      <button
                        type="button"
                        onClick={() => toggleDepartment(dept.id)}
                        className="text-sm font-label font-medium text-light-on-surface-muted hover:text-charcoal underline self-start sm:self-center cursor-pointer whitespace-nowrap"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mode Selector: Keep Private vs Confidential Introduction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setMode('private');
                  setSubmittedRef(null);
                }}
                aria-pressed={mode === 'private'}
                className={`text-left p-6 rounded-md border transition-colors duration-180 flex flex-col gap-2 cursor-pointer ${
                  mode === 'private'
                    ? 'bg-white border-forest-green'
                    : 'bg-light-surface-container-low border-outline-variant hover:border-sage'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Eye className="w-5 h-5 text-forest-green" aria-hidden="true" />
                  <span className="font-label text-xs font-semibold text-forest-green">
                    {mode === 'private' ? 'Selected' : 'Choose this path'}
                  </span>
                </div>
                <h3 className="font-title text-[18px] leading-[26px] font-semibold text-charcoal">
                  Keep this private
                </h3>
                <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                  View direct drop-in hours, locations, and practical steps so
                  you can reach out yourself whenever you feel ready. Nothing is
                  sent.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('referral')}
                aria-pressed={mode === 'referral'}
                className={`text-left p-6 rounded-md border transition-colors duration-180 flex flex-col gap-2 cursor-pointer ${
                  mode === 'referral'
                    ? 'bg-white border-forest-green'
                    : 'bg-light-surface-container-low border-outline-variant hover:border-sage'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <UserCheck
                    className="w-5 h-5 text-forest-green"
                    aria-hidden="true"
                  />
                  <span className="font-label text-xs font-semibold text-forest-green">
                    {mode === 'referral' ? 'Selected' : 'Choose this path'}
                  </span>
                </div>
                <h3 className="font-title text-[18px] leading-[26px] font-semibold text-charcoal">
                  Prepare a confidential introduction
                </h3>
                <p className="font-body text-sm leading-[22px] text-light-on-surface-muted">
                  Decide exactly what details to include and send a single
                  introduction to your chosen teams—only with your explicit
                  consent.
                </p>
              </button>
            </div>

            {/* Path A: Private Self-Guided Action Plan */}
            {mode === 'private' && (
              <div className="bg-white border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-headline text-[24px] leading-8 text-charcoal">
                      Your private support checklist
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-muted">
                      Nothing has been shared. Use these direct details at your
                      own pace.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPrivatePlan}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline-variant bg-light-surface-container-low hover:bg-sage-tint hover:border-sage font-label text-sm font-semibold text-charcoal transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedPlan ? (
                      <>
                        <Check className="w-4 h-4 text-forest-green" aria-hidden="true" />
                        <span>Copied to clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-forest-green" aria-hidden="true" />
                        <span>Copy private plan</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-5">
                  {selectedDepartments.map((dept) => (
                    <div
                      key={dept.id}
                      className="p-5 rounded bg-light-surface-container-low border border-outline-variant flex flex-col gap-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h4 className="font-title text-base font-semibold text-charcoal">
                          {dept.name}
                        </h4>
                        <span className="font-label text-xs font-medium text-forest-green">
                          {dept.hours}
                        </span>
                      </div>
                      <p className="font-body text-sm text-light-on-surface-muted">
                        Visit: {dept.location} · Email: {dept.contactEmail}
                      </p>
                      <ul className="list-disc pl-5 flex flex-col gap-1 text-sm text-charcoal">
                        {dept.privateGuidance.map((stepText, idx) => (
                          <li key={idx}>{stepText}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Path B: Confidential Introduction with Consent */}
            {mode === 'referral' && !submittedRef && (
              <form
                onSubmit={handleSubmitReferral}
                noValidate
                className="bg-white border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-6"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-[24px] leading-8 text-charcoal">
                    Decide what to share
                  </h3>
                  <p className="font-body text-sm text-light-on-surface-muted">
                    Only the fields below will be shared with the{' '}
                    {selectedDepartments.length === 1
                      ? 'selected department'
                      : `${selectedDepartments.length} selected departments`}
                    . No lecturers or outside parties are copied.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="preferred-name"
                      className="font-label text-sm font-semibold text-charcoal"
                    >
                      Preferred name
                    </label>
                    <input
                      id="preferred-name"
                      type="text"
                      value={preferredName}
                      onChange={(e) => setPreferredName(e.target.value)}
                      placeholder="How you'd like to be addressed"
                      className="rounded border border-outline bg-light-surface-container-low px-3.5 py-2.5 font-body text-base text-charcoal focus:outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-email"
                      className="font-label text-sm font-semibold text-charcoal"
                    >
                      University or personal email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="rounded border border-outline bg-light-surface-container-low px-3.5 py-2.5 font-body text-base text-charcoal focus:outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 max-w-sm">
                  <label
                    htmlFor="student-id"
                    className="font-label text-sm font-semibold text-charcoal"
                  >
                    Student ID (optional)
                  </label>
                  <input
                    id="student-id"
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="Leave blank if you prefer"
                    className="rounded border border-outline bg-light-surface-container-low px-3.5 py-2.5 font-body text-base text-charcoal focus:outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeStoryInReferral}
                      onChange={(e) =>
                        setIncludeStoryInReferral(e.target.checked)
                      }
                      className="w-4 h-4 rounded border-outline text-forest-green focus:ring-forest-green"
                    />
                    <span className="font-label text-sm font-semibold text-charcoal">
                      Include a short summary of my situation
                    </span>
                  </label>

                  {includeStoryInReferral && (
                    <textarea
                      rows={4}
                      value={referralNote}
                      onChange={(e) => setReferralNote(e.target.value)}
                      placeholder="Edit or shorten what you'd like the team to read before they reply..."
                      className="mt-1 w-full rounded border border-outline bg-light-surface-container-low px-4 py-3 font-body text-base leading-[26px] text-charcoal focus:outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
                    />
                  )}
                </div>

                {/* Explicit Consent Box */}
                <div className="p-5 rounded bg-sage-tint border border-sage flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="w-5 h-5 text-forest-green shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-sm leading-[22px] text-charcoal">
                      <span className="font-semibold">
                        Explicit consent check:
                      </span>{' '}
                      Your message will only go to{' '}
                      {selectedDepartments.map((d) => d.name).join(' and ')}.
                      Nothing is forwarded automatically to tutors or faculties.
                    </div>
                  </div>
                  <label className="inline-flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="w-4 h-4 mt-1 rounded border-forest-green text-forest-green focus:ring-forest-green"
                    />
                    <span className="font-label text-sm font-semibold text-forest-green">
                      I have reviewed the selected teams and consent to sharing
                      only the details above.
                    </span>
                  </label>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="p-3.5 rounded bg-peach-tint border border-soft-peach text-sm font-body text-charcoal"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setMode('private')}
                    className="font-label text-sm font-semibold text-light-on-surface-muted hover:text-charcoal cursor-pointer text-left"
                  >
                    Switch to private checklist instead
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded bg-forest-green text-white font-label text-[15px] font-semibold hover:bg-primary-soft transition-colors duration-180 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Send confidential introduction</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {/* Confirmation State */}
            {mode === 'referral' && submittedRef && (
              <div className="bg-forest-green text-white rounded-md p-8 flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-primary-soft border border-sage flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 text-soft-peach" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="font-label text-xs font-medium text-soft-peach">
                      Introduction prepared
                    </span>
                    <h3 className="font-headline text-[28px] leading-[34px] text-white">
                      Your request has been recorded.
                    </h3>
                  </div>
                </div>

                <p className="font-body text-base leading-[26px] text-sage-tint max-w-prose">
                  Thank you, {submittedRef.preferredName}. Only the teams you
                  selected have been included, and they will reply to{' '}
                  <span className="text-white font-medium">
                    {submittedRef.email}
                  </span>{' '}
                  within their published response window.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded bg-primary-soft border border-sage">
                  <div>
                    <span className="text-xs font-label text-sage-tint block">
                      Reference code
                    </span>
                    <span className="font-mono tabular-nums text-lg font-medium text-white">
                      {submittedRef.referenceCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-label text-sage-tint block">
                      Recorded
                    </span>
                    <span className="font-mono tabular-nums text-sm text-white">
                      {submittedRef.submittedAt}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-xs font-label text-sage-tint block mb-1">
                      Teams included
                    </span>
                    <span className="text-sm text-white">
                      {submittedRef.departmentNames.join(' · ')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleClearSession}
                    className="px-6 py-3 rounded bg-white text-forest-green font-label text-sm font-semibold hover:bg-sage-tint transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Start a fresh conversation
                  </button>
                  <button
                    type="button"
                    onClick={onBackToLanding}
                    className="px-6 py-3 rounded border border-sage text-white font-label text-sm font-semibold hover:bg-primary-soft transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Return to home page
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
