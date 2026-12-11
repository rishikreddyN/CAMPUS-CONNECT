export interface DepartmentSummary {
  departmentId: string;
  summary: string;
}

export type ReferralStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved';

export interface CampusBridgeReferral {
  referenceId: string;
  createdAt: string;
  status: ReferralStatus;
  selectedCategoryIds: string[];
  selectedDepartmentIds: string[];
  consentGiven: true;
  departmentSummaries: DepartmentSummary[];
}

export interface ReferralSubmission extends CampusBridgeReferral {
  verificationSecret: string;
  simulated: true;
}

export interface TrackingResponse {
  referenceId: string;
  status: ReferralStatus;
  createdAt: string;
  updatedAt: string;
  departments: Array<{ id: string; name: string }>;
  simulated: true;
}

function getApiBaseUrl() {
  const viteEnv = (import.meta as ImportMeta & {
    env?: Record<string, string | undefined>;
  }).env;
  return viteEnv?.VITE_API_BASE_URL ?? 'http://localhost:5000';
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;
  if (!response.ok) {
    throw new Error(payload.error ?? 'The request could not be completed.');
  }
  return payload as T;
}

export async function submitReferral(payload: {
  selectedCategoryIds: string[];
  selectedDepartmentIds: string[];
  departmentSummaries: DepartmentSummary[];
  consentGiven: true;
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/referrals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return readApiResponse<ReferralSubmission>(response);
}

export async function trackReferral(referenceId: string, verificationSecret: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/tracking`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ referenceId, verificationSecret }),
  });
  return readApiResponse<TrackingResponse>(response);
}

export function createSuggestedSummary(
  categoryLabels: string[],
  department: { name: string; description: string },
) {
  const categoryPhrase =
    categoryLabels.length > 0
      ? categoryLabels.map((label) => label.toLowerCase()).join(' and ')
      : 'some challenges';

  return `I would like support with ${categoryPhrase} affecting my university experience. I am reaching out to ${department.name} because ${department.description.toLowerCase()} I would appreciate guidance on the support options available.`;
}
