import { seedCatalog } from './services/catalogSync.js';

async function seed() {
  const result = await seedCatalog();
  console.log(`Seeded and verified ${result.departments} departments, ${result.supportCategories} support categories, and ${result.mappings} mappings.`);
}

seed().catch((error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
});
