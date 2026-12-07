/**
 * Primer praćenih (tracked / run-once) migracija za PostgreSQL.
 *
 * Drajver (već uključen u package.json): pg (i @types/pg)
 *
 * Potrebne promenljive okruženja (.env / Render):
 *   DATABASE_URL=postgresql://korisnik:lozinka@host:5432/naziv_baze
 *
 * Nove migracije se dodaju kao zasebni numerisani fajlovi u ovom folderu
 * (npr. `003_naziv_migracije.ts`) koji eksportuju funkciju `up(client: Client)`.
 */
import fs from 'fs';
import path from 'path';
import { Client } from 'pg';

interface PostgresMigration {
  id: string;
  up: (client: Client) => Promise<void>;
}

/**
 * Automatski učitava sve numerisane migracije iz ovog foldera (npr. `001_...`, `002_...`)
 * sortirane po nazivu fajla.
 */
function loadMigrations(): PostgresMigration[] {
  const ext = path.extname(__filename);
  const files = fs
    .readdirSync(__dirname)
    .filter((file) => /^\d+_.+/.test(file) && file.endsWith(ext) && !file.endsWith('.d.ts'))
    .sort();

  return files.map((file) => {
    const id = path.basename(file, ext);
    const mod = require(path.join(__dirname, file)) as { up?: unknown };

    if (typeof mod.up !== 'function') {
      throw new Error(`Migration file "${file}" must export an async function named "up".`);
    }

    return {
      id,
      up: mod.up as (client: Client) => Promise<void>,
    };
  });
}

/**
 * Kreira pomoćnu tabelu `_migrations` ukoliko već ne postoji.
 * U ovoj tabeli se čuvaju ID-jevi već izvršenih migracija.
 */
async function ensureMigrationsTable(client: Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

/**
 * Proverava da li je migracija sa zadatim ID-jem već izvršena.
 */
async function isMigrationApplied(client: Client, id: string): Promise<boolean> {
  const result = await client.query('SELECT 1 FROM _migrations WHERE id = $1;', [id]);
  return (result.rowCount ?? 0) > 0;
}

/**
 * Beleži u bazi da je migracija sa zadatim ID-jem uspešno izvršena.
 */
async function markMigrationApplied(client: Client, id: string): Promise<void> {
  await client.query('INSERT INTO _migrations (id) VALUES ($1);', [id]);
}

/**
 * Povezuje se na PostgreSQL bazu i redom izvršava sve migracije koje još nisu primenjene.
 */
export async function runPostgresMigrations(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Environment variable DATABASE_URL is not set.');
  }

  const migrations = loadMigrations();
  const client = new Client({ connectionString });
  await client.connect();

  try {
    await ensureMigrationsTable(client);

    for (const migration of migrations) {
      const alreadyApplied = await isMigrationApplied(client, migration.id);
      if (alreadyApplied) {
        console.log(`[Postgres] Skipping ${migration.id} (already applied)`);
        continue;
      }

      console.log(`[Postgres] Running ${migration.id}...`);
      await migration.up(client);
      await markMigrationApplied(client, migration.id);
      console.log(`[Postgres] Completed ${migration.id}`);
    }
  } finally {
    await client.end();
  }
}
