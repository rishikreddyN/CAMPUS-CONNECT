import { departments } from './departments.js';
import { supportCategories } from './supportCategories.js';

const departmentIds = new Set(departments.map((department) => department.id));
const categoryIds = new Set(supportCategories.map((category) => category.id));

export function getDepartmentById(departmentId) {
  return departments.find((department) => department.id === departmentId);
}

export function getCategoryById(categoryId) {
  return supportCategories.find((category) => category.id === categoryId);
}

export function getDepartmentsForCategory(categoryId) {
  const category = getCategoryById(categoryId);
  return category ? category.relevantDepartments.map(getDepartmentById) : [];
}

export function getCategoriesForDepartment(departmentId) {
  const department = getDepartmentById(departmentId);
  return department ? department.supportCategories.map(getCategoryById) : [];
}

function assertUniqueIds(items, itemType) {
  const seenIds = new Set();
  for (const item of items) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate ${itemType} ID found: ${item.id}`);
    seenIds.add(item.id);
  }
}

function assertReferencesExist(references, validIds, referenceType, ownerId) {
  for (const reference of references) {
    if (!validIds.has(reference)) throw new Error(`${ownerId} references missing ${referenceType} ID: ${reference}`);
  }
}

/** Validates IDs, references, mapping coverage, and both mapping directions. */
export function validateDepartmentMappings() {
  assertUniqueIds(departments, 'department');
  assertUniqueIds(supportCategories, 'support category');

  for (const department of departments) {
    assertReferencesExist(department.supportCategories, categoryIds, 'support category', department.id);
    if (department.supportCategories.length === 0) throw new Error(`Department is unmapped: ${department.id}`);
  }

  for (const category of supportCategories) {
    assertReferencesExist(category.relevantDepartments, departmentIds, 'department', category.id);
    if (category.relevantDepartments.length === 0) throw new Error(`Support category is unmapped: ${category.id}`);
    for (const departmentId of category.relevantDepartments) {
      const department = getDepartmentById(departmentId);
      if (!department.supportCategories.includes(category.id)) throw new Error(`Inconsistent mapping: ${category.id} lists ${departmentId}, but the department does not list the category.`);
    }
  }

  for (const department of departments) {
    for (const categoryId of department.supportCategories) {
      const category = getCategoryById(categoryId);
      if (!category.relevantDepartments.includes(department.id)) throw new Error(`Inconsistent mapping: ${department.id} lists ${categoryId}, but the category does not list the department.`);
    }
  }

  return true;
}

// Fail fast during development if either side of the mapping drifts.
validateDepartmentMappings();

// Example: getDepartmentsForCategory('financial_difficulties');
