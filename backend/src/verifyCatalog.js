import { verifyCatalogAgainstSource } from './services/catalogSync.js';

verifyCatalogAgainstSource()
  .then((result) => {
    console.log(`Catalog verified: ${result.departments} departments, ${result.supportCategories} support categories, ${result.mappings} mappings.`);
  })
  .catch((error) => {
    console.error(`Catalog verification failed: ${error.message}`);
    process.exitCode = 1;
  });
