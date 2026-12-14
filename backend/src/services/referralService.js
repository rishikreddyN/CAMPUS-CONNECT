import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { supabase } from '../config/supabase.js';
import { getDepartmentsForCategory } from '../data/departmentMappings.js';
import { departments } from '../data/departments.js';
import { supportCategories } from '../data/supportCategories.js';

const scrypt = promisify(scryptCallback);
const MAX_REFERENCE_ATTEMPTS = 5;
const REFERENCE_RANDOM_LENGTH = 6;
const SUMMARY_MAX_LENGTH = 2000;

export const TRACKING_STATUSES = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
];

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasUniqueStrings(values) {
  return (
    Array.isArray(values) &&
    values.every((value) => isNonEmptyString(value) && value === value.trim()) &&
    new Set(values).size === values.length
  );
}

export function validateReferralInput(body) {
  const {
    selectedCategoryIds,
    selectedDepartmentIds,
    departmentSummaries,
    consentGiven,
  } = body ?? {};

  if (consentGiven !== true) {
    return 'Explicit consent is required before creating a referral.';
  }
  if (
    !hasUniqueStrings(selectedCategoryIds) ||
    selectedCategoryIds.length === 0 ||
    selectedCategoryIds.length > 20
  ) {
    return 'Select between 1 and 20 unique support category IDs.';
  }
  const approvedCategoryIds = new Set(supportCategories.map((category) => category.id));
  const invalidCategoryIds = selectedCategoryIds.filter((id) => !approvedCategoryIds.has(id));
  if (invalidCategoryIds.length > 0) {
    return `Invalid support category ID(s): ${invalidCategoryIds.join(', ')}`;
  }
  if (
    !hasUniqueStrings(selectedDepartmentIds) ||
    selectedDepartmentIds.length === 0 ||
    selectedDepartmentIds.length > 20
  ) {
    return 'Select between 1 and 20 unique department IDs.';
  }
  const approvedDepartmentIds = new Set(departments.map((department) => department.id));
  const invalidDepartmentIds = selectedDepartmentIds.filter((id) => !approvedDepartmentIds.has(id));
  if (invalidDepartmentIds.length > 0) {
    return `Invalid department ID(s): ${invalidDepartmentIds.join(', ')}`;
  }
  if (
    !Array.isArray(departmentSummaries) ||
    departmentSummaries.length !== selectedDepartmentIds.length
  ) {
    return 'Provide exactly one summary for every selected department.';
  }

  const summaryDepartmentIds = departmentSummaries.map(
    (item) => item?.departmentId,
  );
  if (!hasUniqueStrings(summaryDepartmentIds)) {
    return 'Department summaries must contain unique department IDs.';
  }
  if (
    selectedDepartmentIds.some(
      (departmentId) => !summaryDepartmentIds.includes(departmentId),
    )
  ) {
    return 'Every selected department must have exactly one summary.';
  }
  if (
    departmentSummaries.some(
      (item) =>
        !isNonEmptyString(item?.summary) ||
        item.summary.trim().length > SUMMARY_MAX_LENGTH,
    )
  ) {
    return `Each summary must be between 1 and ${SUMMARY_MAX_LENGTH} characters.`;
  }

  return null;
}

export async function hashVerificationSecret(secret) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = await scrypt(secret, salt, 64);
  return `${salt}:${Buffer.from(derivedKey).toString('hex')}`;
}

export async function verifyVerificationSecret(secret, storedHash) {
  const [salt, storedKeyHex] = String(storedHash).split(':');
  if (!salt || !storedKeyHex) return false;

  const derivedKey = await scrypt(secret, salt, 64);
  const storedKey = Buffer.from(storedKeyHex, 'hex');
  const candidateKey = Buffer.from(derivedKey);
  return (
    storedKey.length === candidateKey.length &&
    timingSafeEqual(storedKey, candidateKey)
  );
}

function createReference() {
  const randomPart = randomBytes(4)
    .toString('base64url')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, REFERENCE_RANDOM_LENGTH)
    .toUpperCase()
    .padEnd(REFERENCE_RANDOM_LENGTH, '0');
  return `CB-${new Date().getFullYear()}-${randomPart}`;
}

async function loadValidIds(table, ids) {
  const { data, error } = await supabase.from(table).select('id').in('id', ids);
  if (error) throw error;
  return new Set((data ?? []).map((item) => item.id));
}

function databaseValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

export function normalizeReferralDatabaseError(error) {
  if (error?.code === '23503') {
    return databaseValidationError(
      'A selected category or department no longer exists in the database.',
    );
  }
  if (error?.code === '23514') {
    return databaseValidationError('Referral consent or status is invalid.');
  }
  if (error?.code === '23505' && error?.message?.includes('referral_departments')) {
    return databaseValidationError(
      'Each selected department must have exactly one summary.',
    );
  }
  return error;
}

export async function createReferral({
  selectedCategoryIds,
  selectedDepartmentIds,
  departmentSummaries,
}) {
  const [categoryIds, departmentIds] = await Promise.all([
    loadValidIds('support_categories', selectedCategoryIds),
    loadValidIds('departments', selectedDepartmentIds),
  ]);

  if (categoryIds.size !== selectedCategoryIds.length) {
    const invalidIds = selectedCategoryIds.filter((id) => !categoryIds.has(id));
    throw databaseValidationError(
      `Invalid support category ID(s): ${invalidIds.join(', ')}`,
    );
  }
  if (departmentIds.size !== selectedDepartmentIds.length) {
    const invalidIds = selectedDepartmentIds.filter((id) => !departmentIds.has(id));
    throw databaseValidationError(
      `Invalid department ID(s): ${invalidIds.join(', ')}`,
    );
  }

  const approvedDepartmentIds = new Set(
    selectedCategoryIds.flatMap((categoryId) =>
      getDepartmentsForCategory(categoryId).map((department) => department.id),
    ),
  );
  const unauthorizedDepartments = selectedDepartmentIds.filter(
    (departmentId) => !approvedDepartmentIds.has(departmentId),
  );
  if (unauthorizedDepartments.length > 0) {
    throw databaseValidationError(
      `Selected department(s) are not mapped to the selected support categories: ${unauthorizedDepartments.join(', ')}`,
    );
  }

  const verificationSecret = randomBytes(24).toString('base64url');
  const verificationHash = await hashVerificationSecret(verificationSecret);

  for (let attempt = 0; attempt < MAX_REFERENCE_ATTEMPTS; attempt += 1) {
    const referenceId = createReference();
    const { data, error } = await supabase.rpc('create_referral_transaction', {
      p_reference_id: referenceId,
      p_verification_hash: verificationHash,
      p_consent_given: true,
      p_category_ids: selectedCategoryIds,
      p_department_summaries: departmentSummaries.map((item) => ({
        departmentId: item.departmentId,
        summary: item.summary.trim(),
      })),
    });

    if (!error) {
      const savedReferral = Array.isArray(data) ? data[0] : data;
      return {
        referenceId: savedReferral.reference_id,
        verificationSecret,
        createdAt: savedReferral.created_at,
        status: savedReferral.status,
        selectedCategoryIds: [...selectedCategoryIds],
        selectedDepartmentIds: [...selectedDepartmentIds],
        consentGiven: true,
        departmentSummaries: departmentSummaries.map((item) => ({
          departmentId: item.departmentId,
          summary: item.summary.trim(),
        })),
        simulated: true,
      };
    }

    if (error.code === '23505' && error.message?.includes('reference_id')) {
      continue;
    }
    throw normalizeReferralDatabaseError(error);
  }

  const error = new Error('Could not generate a unique referral reference.');
  error.statusCode = 503;
  throw error;
}

export async function getTrackingInformation(referenceId) {
  const { data: referral, error } = await supabase
    .from('referrals')
    .select('id, reference_id, status, created_at, updated_at')
    .eq('reference_id', referenceId)
    .maybeSingle();
  if (error) throw error;
  if (!referral) return null;

  const { data: departments, error: departmentError } = await supabase
    .from('referral_departments')
    .select('department_id, departments(name)')
    .eq('referral_id', referral.id);
  if (departmentError) throw departmentError;

  return {
    referenceId: referral.reference_id,
    status: referral.status,
    createdAt: referral.created_at,
    updatedAt: referral.updated_at,
    departments: (departments ?? []).map((item) => ({
      id: item.department_id,
      name: item.departments?.name ?? 'Demo department',
    })),
    simulated: true,
  };
}

export async function updateReferralStatus(referenceId, status) {
  const { data, error } = await supabase
    .from('referrals')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('reference_id', referenceId)
    .select('reference_id, status, updated_at')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function isValidReferenceId(value) {
  return typeof value === 'string' && /^CB-\d{4}-[A-Z0-9]{6}$/.test(value);
}

export function isValidVerificationSecret(value) {
  return typeof value === 'string' && value.length >= 20 && value.length <= 100;
}

