/**
 * Primer praćenih (tracked / run-once) migracija za Redis.
 *
 * Drajver (već uključen u package.json): redis
 *
 * Potrebne promenljive okruženja (.env / Render):
 *   REDIS_URL=redis://korisnik:lozinka@host:6379
 *
 * Nove migracije se dodaju kao zasebni numerisani fajlovi u ovom folderu
 * (npr. `003_naziv_migracije.ts`) koji eksportuju funkciju `up(client: RedisClient)`.
 */
import fs from 'fs';
import path from 'path';
import { createClient } from 'redis';

const makeRedisClient = (url: string) => createClient({ url });
export type RedisClient = ReturnType<typeof makeRedisClient>;

interface RedisMigration {
  id: string;
  up: (client: RedisClient) => Promise<void>;
}

/**
 * Automatski učitava sve numerisane migracije iz ovog foldera (npr. `001_...`, `002_...`)
 * sortirane po nazivu fajla.
 */
function loadMigrations(): RedisMigration[] {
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
      up: mod.up as (client: RedisClient) => Promise<void>,
    };
  });
}

/**
 * Proverava u Redis skupu `_migrations` da li je migracija sa zadatim ID-jem već izvršena.
 */
async function isMigrationApplied(client: RedisClient, id: string): Promise<boolean> {
  return Boolean(await client.sIsMember('_migrations', id));
}

/**
 * Dodaje ID izvršene migracije u Redis skup `_migrations`.
 */
async function markMigrationApplied(client: RedisClient, id: string): Promise<void> {
  await client.sAdd('_migrations', id);
}

/**
 * Povezuje se na Redis i redom izvršava sve migracije koje još nisu primenjene.
 */
export async function runRedisMigrations(): Promise<void> {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error('Environment variable REDIS_URL is not set.');
  }

  const migrations = loadMigrations();
  const client = makeRedisClient(url);
  await client.connect();

  try {
    for (const migration of migrations) {
      const alreadyApplied = await isMigrationApplied(client, migration.id);
      if (alreadyApplied) {
        console.log(`[Redis] Skipping ${migration.id} (already applied)`);
        continue;
      }

      console.log(`[Redis] Running ${migration.id}...`);
      await migration.up(client);
      await markMigrationApplied(client, migration.id);
      console.log(`[Redis] Completed ${migration.id}`);
    }
  } finally {
    await client.quit();
  }
}
