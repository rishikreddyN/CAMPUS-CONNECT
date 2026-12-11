/** Support categories available in the manual student intake flow. */
export const supportCategories = [
  { id: 'financial_difficulties', label: 'Financial Difficulties', description: 'Challenges involving fees, living costs, funding, or financial assistance.', relevantDepartments: ['D02', 'D05'] },
  { id: 'academic_difficulties', label: 'Academic Difficulties', description: 'Concerns about attendance, coursework, assessments, or academic progress.', relevantDepartments: ['D03', 'D04'] },
  { id: 'emotional_wellbeing', label: 'Emotional Wellbeing', description: 'Emotional, mental health, stress, or personal wellbeing concerns.', relevantDepartments: ['D01', 'D11'] },
  { id: 'physical_health', label: 'Physical Health', description: 'Physical health concerns that may need medical or accessibility support.', relevantDepartments: ['D06', 'D09'] },
  { id: 'accommodation_issues', label: 'Accommodation Issues', description: 'Problems with housing, hostel life, rooms, or residential arrangements.', relevantDepartments: ['D07'] },
  { id: 'career_guidance', label: 'Career Guidance', description: 'Questions about careers, internships, employability, or placements.', relevantDepartments: ['D04', 'D08'] },
  { id: 'accessibility_needs', label: 'Accessibility Needs', description: 'Requests for accessible services, adjustments, or disability support.', relevantDepartments: ['D09'] },
  { id: 'harassment_or_ragging', label: 'Harassment or Ragging', description: 'Reports or concerns involving harassment, ragging, misconduct, or safety.', relevantDepartments: ['D10'] },
  { id: 'social_isolation', label: 'Social Isolation', description: 'Difficulty building connections or finding a supportive student community.', relevantDepartments: ['D11'] },
  { id: 'general_student_concerns', label: 'General Student Concerns', description: 'General personal, practical, or student-life concerns needing guidance.', relevantDepartments: ['D05', 'D10', 'D12'] },
  { id: 'international_student_concerns', label: 'International Student Concerns', description: 'Support needs related to settling in, studying, or navigating university life internationally.', relevantDepartments: ['D12'] },
];

export const SUPPORT_CATEGORIES = supportCategories;
