export interface CatalogDepartment {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  operatingHours: string;
  availability: string;
  supportCategories: string[];
}

export interface CatalogSupportCategory {
  id: string;
  label: string;
  description: string;
  relevantDepartments: string[];
}

export interface CampusCatalog {
  departments: CatalogDepartment[];
  supportCategories: CatalogSupportCategory[];
}

const apiBaseUrl = () => {
  const viteEnv = (import.meta as ImportMeta & {
    env?: Record<string, string | undefined>;
  }).env;
  return viteEnv?.VITE_API_BASE_URL ?? 'http://localhost:5000';
};

export async function fetchCatalog(): Promise<CampusCatalog> {
  const response = await fetch(`${apiBaseUrl()}/api/catalog`);
  const payload = (await response.json().catch(() => ({}))) as CampusCatalog & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(payload.error ?? 'Support catalog is unavailable.');
  }
  return payload;
}
