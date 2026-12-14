import { departments } from '../data/departments.js';
import { supportCategories } from '../data/supportCategories.js';
import { supabase } from '../config/supabase.js';

const expectedDepartmentRows = departments.map(
  ({ id, name, description, contactEmail, operatingHours, availability }) => ({
    id,
    name,
    description,
    contact_email: contactEmail,
    operating_hours: operatingHours,
    availability,
  }),
);

const expectedCategoryRows = supportCategories.map(
  ({ id, label, description }) => ({ id, label, description }),
);

const expectedMappingRows = supportCategories.flatMap((category) =>
  category.relevantDepartments.map((departmentId) => ({
    category_id: category.id,
    department_id: departmentId,
  })),
);

function sortRows(rows, keys) {
  return [...rows].sort((first, second) =>
    keys.reduce((result, key) => result || String(first[key]).localeCompare(String(second[key])), 0),
  );
}

function rowsMatch(actualRows, expectedRows, keys) {
  return JSON.stringify(sortRows(actualRows, keys)) === JSON.stringify(sortRows(expectedRows, keys));
}

function assertExactRows(label, actualRows, expectedRows, keys) {
  if (!rowsMatch(actualRows, expectedRows, keys)) {
    throw new Error(
      `${label} is out of sync. Expected ${expectedRows.length} exact rows, found ${actualRows.length}.`,
    );
  }
}

async function selectRows(table, columns = '*') {
  const { data, error } = await supabase.from(table).select(columns);
  if (error) throw error;
  return data ?? [];
}

export async function seedCatalog() {
  const { error: departmentsError } = await supabase
    .from('departments')
    .upsert(expectedDepartmentRows, { onConflict: 'id' });
  if (departmentsError) throw departmentsError;

  const { error: categoriesError } = await supabase
    .from('support_categories')
    .upsert(expectedCategoryRows, { onConflict: 'id' });
  if (categoriesError) throw categoriesError;

  const { error: mappingsError } = await supabase
    .from('support_category_departments')
    .upsert(expectedMappingRows, { onConflict: 'category_id,department_id' });
  if (mappingsError) throw mappingsError;

  const currentMappings = await selectRows(
    'support_category_departments',
    'category_id, department_id',
  );
  const expectedMappingKeys = new Set(
    expectedMappingRows.map((row) => `${row.category_id}:${row.department_id}`),
  );
  const staleMappings = currentMappings.filter(
    (row) => !expectedMappingKeys.has(`${row.category_id}:${row.department_id}`),
  );
  for (const row of staleMappings) {
    const { error } = await supabase
      .from('support_category_departments')
      .delete()
      .eq('category_id', row.category_id)
      .eq('department_id', row.department_id);
    if (error) throw error;
  }

  await verifyCatalogAgainstSource();
  return {
    departments: expectedDepartmentRows.length,
    supportCategories: expectedCategoryRows.length,
    mappings: expectedMappingRows.length,
  };
}

export async function verifyCatalogAgainstSource() {
  const [actualDepartments, actualCategories, actualMappings] = await Promise.all([
    selectRows('departments'),
    selectRows('support_categories'),
    selectRows('support_category_departments', 'category_id, department_id'),
  ]);

  assertExactRows(
    'Departments',
    actualDepartments.map(({ id, name, description, contact_email, operating_hours, availability }) => ({
      id,
      name,
      description,
      contact_email,
      operating_hours,
      availability,
    })),
    expectedDepartmentRows,
    ['id', 'name', 'description', 'contact_email', 'operating_hours', 'availability'],
  );
  assertExactRows(
    'Support categories',
    actualCategories.map(({ id, label, description }) => ({ id, label, description })),
    expectedCategoryRows,
    ['id', 'label', 'description'],
  );
  assertExactRows(
    'Support category mappings',
    actualMappings,
    expectedMappingRows,
    ['category_id', 'department_id'],
  );

  return {
    departments: actualDepartments.length,
    supportCategories: actualCategories.length,
    mappings: actualMappings.length,
  };
}

export async function getCatalog() {
  const [departmentRows, categoryRows, mappingRows] = await Promise.all([
    selectRows('departments'),
    selectRows('support_categories'),
    selectRows('support_category_departments', 'category_id, department_id'),
  ]);

  const departmentsById = new Map(
    departmentRows.map((department) => [department.id, {
      id: department.id,
      name: department.name,
      description: department.description,
      contactEmail: department.contact_email,
      operatingHours: department.operating_hours,
      availability: department.availability,
      supportCategories: [],
    }]),
  );
  const categoriesById = new Map(
    categoryRows.map((category) => [category.id, {
      id: category.id,
      label: category.label,
      description: category.description,
      relevantDepartments: [],
    }]),
  );

  for (const mapping of mappingRows) {
    departmentsById.get(mapping.department_id)?.supportCategories.push(mapping.category_id);
    categoriesById.get(mapping.category_id)?.relevantDepartments.push(mapping.department_id);
  }

  return {
    departments: [...departmentsById.values()],
    supportCategories: [...categoriesById.values()],
  };
}
