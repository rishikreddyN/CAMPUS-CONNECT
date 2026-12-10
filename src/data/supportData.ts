export type SupportCategoryId =
  | 'academic'
  | 'financial'
  | 'wellbeing'
  | 'accommodation'
  | 'personal';

export interface SupportCategory {
  id: SupportCategoryId;
  title: string;
  subtitle: string;
  description: string;
  icon: 'book-open' | 'wallet' | 'heart-handshake' | 'home' | 'users';
  tint: 'sage' | 'peach';
}

export interface SupportDepartment {
  id: string;
  categoryId: SupportCategoryId;
  name: string;
  teamLabel: string;
  summary: string;
  whenToContact: string[];
  privateGuidance: string[];
  responseTime: string;
  location: string;
  hours: string;
  contactEmail: string;
  confidentialityNote: string;
  keywords: string[];
}

export interface StarterScenario {
  id: string;
  label: string;
  categoryId: SupportCategoryId;
  text: string;
}

export const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA_KAEbIfixT-ii2olNPPDaAdqDy29U4F3vyTJ0_aqbnJ9Fl7bgZ6oBCJvckMThrtSTfB33X9noZhhjkqVELgWpEYH8FirmWRePgszq78Xcv6KWenzlQHEs3uEguql42uOAmxqlwstSRB9Sk7ncs9IIXqqL45zSsh8DQKHbATSfZWoIiehwEYnKK_z8PZVEteuLL5JrdPjTMbTlWv-VG-xcfC-HI5dpErBlJu4OttO35NhQV8OupShdawpQVA';

export const STORY_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAuA1cTWNOolcj7WqVTSZPVdmbHDz8blrnr4sAP4i_FOjzj5IbxzuaV8dxFWwRSraDboQIoiDmQ7yfCuyvl5mcOVD7cGXNXfYjiNCjbvVvEXvJNFUnUE8c7rpRq7c_BoOBqaDFFhHmeZIoVkj0pE3iwk6yc0EaAsFdOemiCab3z9-7rxgsJA2knSKLZVAG29u-oNtHe1M_uG65BH58toEBc-7c9KtrUUJdicwEMOrFezcs8DIXoWIIuQGaqsa6FkA';

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  {
    id: 'academic',
    title: 'Academic Difficulties',
    subtitle: 'Extensions, study skills & advising',
    description:
      'Support for falling behind on coursework, mitigating circumstances, exam adjustments, or changing your study plan.',
    icon: 'book-open',
    tint: 'sage',
  },
  {
    id: 'financial',
    title: 'Financial Assistance',
    subtitle: 'Hardship funds & money guidance',
    description:
      'Help with unexpected living costs, emergency student bursaries, tuition payment plans, and confidential budgeting advice.',
    icon: 'wallet',
    tint: 'peach',
  },
  {
    id: 'wellbeing',
    title: 'Emotional Wellbeing',
    subtitle: 'Counselling & mental health',
    description:
      'Access to university counselling services, mental health practitioners, and calm, confidential spaces to talk things through.',
    icon: 'heart-handshake',
    tint: 'sage',
  },
  {
    id: 'accommodation',
    title: 'Accommodation',
    subtitle: 'Residence & housing advice',
    description:
      'Guidance for campus hall concerns, roommate conflicts, private tenancy questions, or urgent housing transitions.',
    icon: 'home',
    tint: 'sage',
  },
  {
    id: 'personal',
    title: 'Personal Support',
    subtitle: 'Life events & campus welfare',
    description:
      'Compassionate support for bereavement, caring responsibilities, international student transitions, or personal safety.',
    icon: 'users',
    tint: 'peach',
  },
];

export const SUPPORT_DEPARTMENTS: SupportDepartment[] = [
  {
    id: 'academic-advising',
    categoryId: 'academic',
    name: 'Academic Advising & Mitigating Circumstances',
    teamLabel: 'Academic Support',
    summary:
      'Helps you request deadline extensions, plan catch-up schedules, submit mitigating circumstances, or pause assessments without navigating faculty bureaucracy alone.',
    whenToContact: [
      'You missed or are about to miss an assignment deadline due to personal or health reasons',
      'You are considering changing modules, reducing your course load, or taking a study break',
      'Exam anxiety or illness affected a recent test or presentation',
    ],
    privateGuidance: [
      'You can request a short self-certified extension (up to 5 working days) before the submission time in most departments.',
      'You do not need to share sensitive medical details with your lecturer—advisors verify evidence confidentially.',
      'Write down the affected module codes and assessment dates before reaching out so an advisor can act quickly.',
    ],
    responseTime: 'Within 1 working day',
    location: 'Founders Hall, Ground Floor, Room G14',
    hours: 'Mon–Fri, 9:00 AM – 5:00 PM (Drop-in 1:00 PM – 3:00 PM)',
    contactEmail: 'advising@campusbridge.edu',
    confidentialityNote:
      'Your reason is kept between you and your advisor; lecturers only receive confirmation of an approved adjustment.',
    keywords: [
      'deadline',
      'assignment',
      'essay',
      'exam',
      'grade',
      'failing',
      'behind',
      'coursework',
      'extension',
      'study',
      'class',
      'lecture',
      'advisor',
      'mitigating',
      'academic',
      'thesis',
      'dissertation',
      'dropout',
      'fail',
    ],
  },
  {
    id: 'learning-accessibility',
    categoryId: 'academic',
    name: 'Study Skills & Learning Adjustments',
    teamLabel: 'Academic Support',
    summary:
      'Provides one-to-one academic coaching, time-management planning, and reasonable adjustments for focus, dyslexia, ADHD, or long-term health conditions.',
    whenToContact: [
      'Concentration, reading load, or executive function feels unmanageable',
      'You need quiet-room exam arrangements or note-taking software',
      'You are returning to study after time away and want structure',
    ],
    privateGuidance: [
      'You do not need an existing formal diagnosis to book an initial screening conversation.',
      'Weekly 30-minute study planning sessions are free and open to all undergraduate and postgraduate students.',
    ],
    responseTime: 'Within 2 working days',
    location: 'Main Library, Learning Commons Wing, Level 2',
    hours: 'Mon–Fri, 9:30 AM – 4:30 PM',
    contactEmail: 'learning-support@campusbridge.edu',
    confidentialityNote:
      'Individual learning plans are shared only with the exam office when you approve the adjustments.',
    keywords: [
      'focus',
      'adhd',
      'dyslexia',
      'disability',
      'adjustment',
      'notes',
      'concentrate',
      'overwhelmed',
      'time management',
      'procrastination',
      'reading',
    ],
  },
  {
    id: 'financial-aid',
    categoryId: 'financial',
    name: 'Student Hardship & Financial Guidance',
    teamLabel: 'Financial Assistance',
    summary:
      'Offers non-repayable emergency bursaries, short-term interest-free bridge loans, tuition installment reviews, and practical cost-of-living support.',
    whenToContact: [
      'Rent, utility bills, or groceries are causing immediate strain',
      'A part-time job ended unexpectedly or family support changed',
      'A student loan or scholarship disbursement has been delayed',
    ],
    privateGuidance: [
      'Emergency food and travel vouchers can be issued the same day without waiting for full hardship panel review.',
      'Hardship grants do not need to be repaid and do not affect your academic record.',
      'Bring a recent bank summary or tenancy agreement if you decide to apply—no judgmental questioning.',
    ],
    responseTime: 'Same day for urgent requests; 2 working days standard',
    location: 'Student Hub, West Atrium, Desk 3',
    hours: 'Mon–Fri, 9:00 AM – 4:30 PM',
    contactEmail: 'hardship@campusbridge.edu',
    confidentialityNote:
      'Financial applications are completely separate from your academic department and tutors.',
    keywords: [
      'money',
      'rent',
      'bills',
      'afford',
      'groceries',
      'food',
      'debt',
      'loan',
      'tuition',
      'fee',
      'bursary',
      'scholarship',
      'financial',
      'job',
      'work',
      'pay',
      'broke',
      'cash',
      'cost',
    ],
  },
  {
    id: 'counselling-wellbeing',
    categoryId: 'wellbeing',
    name: 'Counselling & Mental Wellbeing Service',
    teamLabel: 'Emotional Wellbeing',
    summary:
      'Connects you with accredited university counsellors and mental health practitioners for single-session listening spaces, ongoing therapy, or burnout recovery.',
    whenToContact: [
      'You feel burnt out, persistently anxious, low, or unable to sleep',
      'Everything feels heavy at once and you need a calm person to talk through it with',
      'You want practical strategies for panic, loneliness, or grief',
    ],
    privateGuidance: [
      'Same-day 25-minute calm check-in slots open every morning at 8:30 AM—no prior referral needed.',
      'You can request a practitioner who matches your cultural background or language preference.',
      'If you need support outside office hours, the university 24/7 confidential listening line is available every night.',
    ],
    responseTime: 'Same-day triage for urgent wellbeing; 2–3 days for planned appointments',
    location: 'Meadow House, Quiet Garden Entrance',
    hours: 'Mon–Fri, 8:30 AM – 6:00 PM (Evening online slots Tue & Thu)',
    contactEmail: 'wellbeing@campusbridge.edu',
    confidentialityNote:
      'Strictly confidential medical-standard records; nothing is shared with faculties or parents.',
    keywords: [
      'anxious',
      'anxiety',
      'stress',
      'stressed',
      'burnt out',
      'burnout',
      'depressed',
      'depression',
      'lonely',
      'sleep',
      'panic',
      'overwhelmed',
      'mental',
      'counselling',
      'counseling',
      'sad',
      'crying',
      'exhausted',
      'therapy',
      'talk',
    ],
  },
  {
    id: 'accommodation-office',
    categoryId: 'accommodation',
    name: 'Accommodation & Tenancy Advisory',
    teamLabel: 'Accommodation',
    summary:
      'Supports students with university hall transfers, roommate mediation, private landlord disputes, contract checks, and emergency temporary housing.',
    whenToContact: [
      'Housemate or hall conflict is making your living space feel unsafe or exhausting',
      'A private landlord is withholding a deposit or neglecting repairs',
      'You need to leave a tenancy early or find urgent short-term accommodation',
    ],
    privateGuidance: [
      'Our housing advisors review private tenancy agreements for free before or after you sign.',
      'Hall room transfers due to wellbeing or conflict are prioritized quietly without confrontational meetings.',
    ],
    responseTime: 'Within 1 working day (same day if housing safety is affected)',
    location: 'Residence Office, Elm Court',
    hours: 'Mon–Fri, 9:00 AM – 5:00 PM',
    contactEmail: 'housing@campusbridge.edu',
    confidentialityNote:
      'Dispute guidance stays confidential; advisors never contact landlords or flatmates without your permission.',
    keywords: [
      'housing',
      'room',
      'roommate',
      'flatmate',
      'housemate',
      'landlord',
      'accommodation',
      'dorm',
      'hall',
      'tenancy',
      'lease',
      'evict',
      'deposit',
      'noise',
      'living',
      'move',
    ],
  },
  {
    id: 'student-welfare',
    categoryId: 'personal',
    name: 'Student Welfare & Life Events Team',
    teamLabel: 'Personal Support',
    summary:
      'Walks alongside you during bereavement, family illness, caring responsibilities, personal safety concerns, or major life transitions.',
    whenToContact: [
      'You experienced a bereavement or family emergency and cannot manage normal routines',
      'You are balancing university with caring for a child or family member',
      'You need a single point of contact to coordinate support across multiple offices',
    ],
    privateGuidance: [
      'A welfare caseworker can notify multiple university offices on your behalf only after you review the exact wording.',
      'Compassionate leave options protect your student status while you take space.',
    ],
    responseTime: 'Within 1 working day',
    location: 'Student Hub, First Floor, Quiet Suite 104',
    hours: 'Mon–Fri, 8:30 AM – 5:30 PM',
    contactEmail: 'welfare@campusbridge.edu',
    confidentialityNote:
      'Welfare notes are private; you choose who is notified and what details are shared.',
    keywords: [
      'bereavement',
      'died',
      'death',
      'grief',
      'family',
      'caring',
      'carer',
      'child',
      'safety',
      'harassment',
      'assault',
      'personal',
      'emergency',
      'homesick',
      'international',
      'visa',
      'alone',
    ],
  },
  {
    id: 'international-support',
    categoryId: 'personal',
    name: 'International Student & Visa Advisory',
    teamLabel: 'Personal Support',
    summary:
      'Provides regulated visa guidance, cultural transition support, healthcare registration help, and advice on how academic changes affect immigration status.',
    whenToContact: [
      'You are worried about how a study break or extension affects your student visa',
      'You are adjusting to a new country, language, or healthcare system',
      'You need help opening a bank account or proving enrollment status',
    ],
    privateGuidance: [
      'Always speak with a visa advisor before submitting an official interruption of studies so your status stays protected.',
      'All immigration advice is free and independent of UK/national border enforcement.',
    ],
    responseTime: 'Within 1–2 working days',
    location: 'Global Commons, Building B, Room 202',
    hours: 'Mon–Fri, 9:30 AM – 4:30 PM',
    contactEmail: 'international@campusbridge.edu',
    confidentialityNote:
      'Advisors provide confidential guidance and never report inquiries externally.',
    keywords: [
      'visa',
      'international',
      'passport',
      'immigration',
      'abroad',
      'homesick',
      'country',
      'language',
      'culture',
      'overseas',
    ],
  },
];

export const STARTER_SCENARIOS: StarterScenario[] = [
  {
    id: 'deadline-stress',
    label: 'Missed deadline & stress',
    categoryId: 'academic',
    text: "I've fallen behind on two assignments this month and I'm feeling too anxious to email my lecturers. I'm worried I might fail the term.",
  },
  {
    id: 'rent-groceries',
    label: 'Rent & living costs',
    categoryId: 'financial',
    text: 'My part-time hours were cut unexpectedly and I am struggling to cover next month’s rent and groceries while waiting for my next loan payment.',
  },
  {
    id: 'burnout-sleep',
    label: 'Burnout & exhaustion',
    categoryId: 'wellbeing',
    text: "I feel completely burnt out, I haven't been sleeping well for weeks, and even small tasks feel overwhelming right now.",
  },
  {
    id: 'housing-conflict',
    label: 'Housemate & housing worry',
    categoryId: 'accommodation',
    text: "Things have become tense with my flatmates and it's affecting my ability to study and rest. I want to know if I can move rooms quietly.",
  },
  {
    id: 'family-bereavement',
    label: 'Family bereavement',
    categoryId: 'personal',
    text: 'A close family member recently passed away and I need to travel home, pause my deadlines, and talk to someone about taking time off.',
  },
];

export interface MatchedDepartmentResult {
  department: SupportDepartment;
  reasons: string[];
  score: number;
}

export function matchSupportDepartments(
  story: string,
  selectedCategories: SupportCategoryId[]
): MatchedDepartmentResult[] {
  const normalized = story.toLowerCase().trim();
  const words = normalized.split(/[^a-z0-9]+/).filter(Boolean);

  const scored: MatchedDepartmentResult[] = SUPPORT_DEPARTMENTS.map((dept) => {
    let score = 0;
    const matchedKeywords: string[] = [];

    if (selectedCategories.includes(dept.categoryId)) {
      score += 4;
    }

    for (const kw of dept.keywords) {
      if (kw.includes(' ')) {
        if (normalized.includes(kw)) {
          score += 3;
          matchedKeywords.push(kw);
        }
      } else if (words.includes(kw) || normalized.includes(kw)) {
        score += 2;
        if (!matchedKeywords.includes(kw)) {
          matchedKeywords.push(kw);
        }
      }
    }

    const reasons: string[] = [];
    if (selectedCategories.includes(dept.categoryId)) {
      const cat = SUPPORT_CATEGORIES.find((c) => c.id === dept.categoryId);
      if (cat) {
        reasons.push(`Matches your selected area: ${cat.title}`);
      }
    }
    if (matchedKeywords.length > 0) {
      const preview = matchedKeywords.slice(0, 3).join(', ');
      reasons.push(`Relevant to what you shared (${preview})`);
    }
    if (reasons.length === 0) {
      reasons.push(`Part of ${dept.teamLabel} campus services`);
    }

    return {
      department: dept,
      reasons,
      score,
    };
  });

  const relevant = scored.filter((item) => item.score > 0);
  if (relevant.length > 0) {
    return relevant.sort((a, b) => b.score - a.score);
  }

  // Fallback when user enters very short general text without specific keywords
  return scored.slice(0, 3).map((item) => ({
    ...item,
    reasons: ['Recommended starting point to explore your options privately'],
  }));
}
