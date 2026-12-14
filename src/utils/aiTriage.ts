export interface AiCategorySuggestion {
  id: string;
  label: string;
  reason: string;
}

export interface AiAnalysisData {
  identifiedCategories: AiCategorySuggestion[];
  requiresFollowUp: boolean;
  followUpQuestion: string | null;
  recommendedDepartments: Array<{ id: string; name: string; description: string }>;
  urgentGuidance?: string;
}

function getApiBaseUrl() {
  const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  return viteEnv?.VITE_API_BASE_URL ?? 'http://localhost:5000';
}

export async function analyzeStudentMessage(message: string): Promise<AiAnalysisData> {
  const response = await fetch(`${getApiBaseUrl()}/api/ai/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  const payload = (await response.json().catch(() => ({}))) as { error?: string; data?: AiAnalysisData };
  if (!response.ok || !payload.data) throw new Error(payload.error ?? 'AI analysis is unavailable. You can use manual selection.');
  return payload.data;
}
