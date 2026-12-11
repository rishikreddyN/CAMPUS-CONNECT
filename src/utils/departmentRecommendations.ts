import type { CampusCatalog, CatalogDepartment } from './catalog';

export interface DepartmentRecommendation {
  department: CatalogDepartment;
  matchedCategories: string[];
  matchCount: number;
  originalOrder: number;
}

/**
 * Combines category mappings into unique department recommendations.
 * Invalid categories and missing department records are ignored safely.
 */
export function buildDepartmentRecommendations(
  selectedCategoryIds: string[],
  catalog: CampusCatalog,
): DepartmentRecommendation[] {
  const recommendations = new Map<string, DepartmentRecommendation>();
  const departmentsById = new Map(
    catalog.departments.map((department) => [department.id, department]),
  );
  const categoriesById = new Map(
    catalog.supportCategories.map((category) => [category.id, category]),
  );

  for (const categoryId of selectedCategoryIds) {
    const category = categoriesById.get(categoryId);
    if (!category) continue;

    for (const departmentId of category.relevantDepartments) {
      const department = departmentsById.get(departmentId);
      if (!department) continue;

      const existing = recommendations.get(department.id);
      if (existing) {
        if (!existing.matchedCategories.includes(categoryId)) {
          existing.matchedCategories.push(categoryId);
          existing.matchCount += 1;
        }
        continue;
      }

      recommendations.set(department.id, {
        department,
        matchedCategories: [categoryId],
        matchCount: 1,
        originalOrder: catalog.departments.findIndex((item) => item.id === department.id),
      });
    }
  }

  return [...recommendations.values()].sort(
    (first, second) =>
      second.matchCount - first.matchCount ||
      first.originalOrder - second.originalOrder,
  );
}
