import dotenv from 'dotenv';
import { runPostgresMigrations } from './migrations/postgres';

// Učitava promenljive okruženja iz .env fajla (npr. DATABASE_URL, MONGO_URI, REDIS_URL...)
dotenv.config();

/**
 * Glavna funkcija koja pokreće migracije za sve baze koje projekat koristi.
 * Ova skripta se izvršava automatski pre pokretanja servera (`node dist/migrate.js && node dist/index.js`).
 *
 * Uputstvo:
 * 1. Kopirati odgovarajući folder iz `examples/migrations/<baza>/` u `src/migrations/<baza>/`.
 * 2. Dodati nove migracije kao numerisane fajlove unutar tog foldera (npr. `003_naziv_migracije.ts`)
 *    koji eksportuju funkciju `up`.
 * 3. Importovati i pozvati `await run<Baza>Migrations()` unutar ove funkcije.
 *    (Ako projekat koristi više baza istovremeno, možete pozvati više funkcija redom.)
 */
async function runAllMigrations(): Promise<void> {
  console.log('Running migrations...');

  // Primer korišćenja:
  await runPostgresMigrations();
  // await runMongoMigrations();
  // await runRedisMigrations();
  // await runCassandraMigrations();
  // await runNeo4jMigrations();
}

runAllMigrations().catch((error) => {
  console.error('Error running migrations:', error);
  process.exit(1);
});
