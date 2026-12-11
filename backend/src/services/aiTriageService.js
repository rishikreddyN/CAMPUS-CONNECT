import { env } from '../config/env.js';
import { departments } from '../data/departments.js';
import { supportCategories } from '../data/supportCategories.js';
import { getDepartmentsForCategory } from '../data/departmentMappings.js';

export const MAX_MESSAGE_LENGTH = 4000;
const MAX_REASON_LENGTH = 240;
const MAX_FOLLOW_UP_LENGTH = 320;
const allowedCategoryIds = new Set(supportCategories.map(({ id }) => id));
const approvedDepartmentIds = new Set(departments.map(({ id }) => id));

const categoryPrompt = supportCategories
  .map(({ id, description }) => `${id}: ${description}`)
  .join('\n');

const SYSTEM_PROMPT = `You classify a university student's support needs. Return JSON only with exactly these fields: identifiedCategories (array of {id, reason}), requiresFollowUp (boolean), followUpQuestion (string or null). Use only these category IDs and do not output departments, contact details, diagnoses, eligibility decisions, or referrals. If the concern is unclear, return an empty array, requiresFollowUp true, and one short question. Reasons must be brief and factual.\nApproved categories:\n${categoryPrompt}`;

function serviceError(message, statusCode = 503, code = 'AI_UNAVAILABLE') {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

export function validateAnalyzeInput(body) {
  if (typeof body?.message !== 'string' || body.message.trim().length === 0) {
    return 'Message must be a non-empty string.';
  }
  if (body.message.trim().length > MAX_MESSAGE_LENGTH) {
    return `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }
  return null;
}

function urgentGuidanceFor(message) {
  const urgentPattern = /\b(kill myself|suicid|self[- ]harm|hurt myself|in immediate danger|life[- ]threatening|can['’]?t breathe|overdose|being attacked|emergency)\b/i;
  return urgentPattern.test(message)
    ? 'If you may be in immediate danger, contact local emergency services now or go to the nearest emergency department. If possible, stay with someone you trust. CampusBridge has not alerted anyone on your behalf.'
    : null;
}

function parseModelContent(content) {
  if (typeof content === 'object' && content !== null) return content;
  if (typeof content !== 'string' || content.trim().length === 0) {
    throw serviceError('The AI returned an empty response.', 502, 'AI_EMPTY_RESPONSE');
  }
  try {
    return JSON.parse(content);
  } catch {
    throw serviceError('The AI returned invalid structured output.', 502, 'AI_INVALID_JSON');
  }
}

function validateModelOutput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw serviceError('The AI returned an invalid response.', 502, 'AI_INVALID_OUTPUT');
  }
  const categories = value.identifiedCategories;
  if (!Array.isArray(categories) || categories.length > supportCategories.length) {
    throw serviceError('The AI returned invalid support categories.', 502, 'AI_INVALID_CATEGORIES');
  }

  const seen = new Set();
  const identifiedCategories = categories.map((item) => {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || typeof item.reason !== 'string') {
      throw serviceError('The AI returned an invalid support category.', 502, 'AI_INVALID_CATEGORIES');
    }
    const id = item.id.trim();
    const reason = item.reason.trim();
    if (!allowedCategoryIds.has(id)) {
      throw serviceError('The AI returned an unsupported support category.', 422, 'AI_UNSUPPORTED_CATEGORY');
    }
    if (seen.has(id)) {
      throw serviceError('The AI returned duplicate support categories.', 422, 'AI_DUPLICATE_CATEGORY');
    }
    if (reason.length === 0 || reason.length > MAX_REASON_LENGTH) {
      throw serviceError('The AI returned an invalid category reason.', 422, 'AI_INVALID_REASON');
    }
    seen.add(id);
    const category = supportCategories.find((entry) => entry.id === id);
    return { id, label: category.label, reason };
  });

  if (typeof value.requiresFollowUp !== 'boolean') {
    throw serviceError('The AI returned an invalid follow-up flag.', 502, 'AI_INVALID_FOLLOW_UP');
  }
  if (value.followUpQuestion !== null && typeof value.followUpQuestion !== 'string') {
    throw serviceError('The AI returned an invalid follow-up question.', 502, 'AI_INVALID_FOLLOW_UP');
  }
  const followUpQuestion = typeof value.followUpQuestion === 'string' ? value.followUpQuestion.trim() : null;
  if (followUpQuestion && followUpQuestion.length > MAX_FOLLOW_UP_LENGTH) {
    throw serviceError('The AI returned an overly long follow-up question.', 422, 'AI_INVALID_FOLLOW_UP');
  }
  if (identifiedCategories.length === 0 && !value.requiresFollowUp) {
    return {
      identifiedCategories,
      requiresFollowUp: true,
      followUpQuestion: followUpQuestion || 'Could you tell us a little more about what has been difficult?',
    };
  }
  if (value.requiresFollowUp && !followUpQuestion) {
    throw serviceError('The AI requested follow-up without a question.', 502, 'AI_INVALID_FOLLOW_UP');
  }
  return { identifiedCategories, requiresFollowUp: value.requiresFollowUp, followUpQuestion };
}

function mapDepartments(identifiedCategories) {
  const byId = new Map();
  for (const category of identifiedCategories) {
    for (const department of getDepartmentsForCategory(category.id)) {
      if (!approvedDepartmentIds.has(department.id)) {
        throw serviceError('A department mapping is not approved.', 500, 'INVALID_DEPARTMENT_MAPPING');
      }
      byId.set(department.id, {
        id: department.id,
        name: department.name,
        description: department.description,
      });
    }
  }
  return [...byId.values()];
}

async function callFireworks(message, signal) {
  if (!env.fireworksApiKey) {
    throw serviceError('AI analysis is not configured. You can continue with manual selection.', 503, 'AI_NOT_CONFIGURED');
  }
  let response;
  try {
    response = await fetch(`${env.fireworksBaseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.fireworksApiKey}`,
      },
      body: JSON.stringify({
        model: env.fireworksModel,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: message.trim() },
        ],
        temperature: 0,
        max_tokens: 320,
        // This model reasons by default. Triage needs a short visible JSON
        // answer; disabling thinking prevents the reasoning trace consuming
        // the entire output budget and leaving message.content empty.
        chat_template_kwargs: { enable_thinking: false },
        response_format: { type: 'json_object' },
      }),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw serviceError('AI analysis timed out. You can continue with manual selection.', 504, 'AI_TIMEOUT');
    throw serviceError('AI analysis is temporarily unavailable. You can continue with manual selection.', 503, 'AI_UNAVAILABLE');
  }
  if (!response.ok) {
    const providerBody = await response.text().catch(() => '');
    console.error('Fireworks request failed:', {
      status: response.status,
      model: env.fireworksModel,
      detail: providerBody.slice(0, 300),
    });
    if (response.status === 429) throw serviceError('AI analysis is rate limited. Please try again shortly or use manual selection.', 429, 'AI_RATE_LIMITED');
    if (response.status === 401 || response.status === 403) throw serviceError('The Fireworks API key was rejected. Check the backend key configuration.', 503, 'AI_AUTH_FAILED');
    if (response.status === 404) throw serviceError('The configured Fireworks model was not found for this account.', 503, 'AI_MODEL_UNAVAILABLE');
    if (response.status === 400) throw serviceError('Fireworks rejected the analysis request. Check model and JSON response-mode support.', 503, 'AI_REQUEST_REJECTED');
    throw serviceError('AI analysis is temporarily unavailable. You can continue with manual selection.', 503, 'AI_UNAVAILABLE');
  }
  const payload = await response.json().catch(() => null);
  return parseModelContent(payload?.choices?.[0]?.message?.content);
}

export async function analyzeStudentMessage(message) {
  const urgentGuidance = urgentGuidanceFor(message);
  if (urgentGuidance) return { urgentGuidance, identifiedCategories: [], requiresFollowUp: false, followUpQuestion: null, recommendedDepartments: [] };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.fireworksTimeoutMs);
  try {
    const result = validateModelOutput(await callFireworks(message, controller.signal));
    return { ...result, recommendedDepartments: mapDepartments(result.identifiedCategories) };
  } finally {
    clearTimeout(timeout);
  }
}

export { approvedDepartmentIds, allowedCategoryIds, mapDepartments };
