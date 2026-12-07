/**
 * Primer praćenih (tracked / run-once) migracija za MongoDB.
 *
 * Drajver (već uključen u package.json): mongodb
 *
 * Potrebne promenljive okruženja (.env / Render):
 *   MONGO_URI=mongodb+srv://korisnik:lozinka@cluster.mongodb.net/naziv_baze
 *   MONGO_DB_NAME=naziv_baze (opciono ako je baza već navedena u MONGO_URI)
 *
 * Nove migracije se dodaju kao zasebni numerisani fajlovi u ovom folderu
 * (npr. `003_naziv_migracije.ts`) koji eksportuju funkciju `up(db: Db)`.
 */
import fs from 'fs';
import path from 'path';
import { Db, MongoClient } from 'mongodb';

interface MongoMigration {
  id: string;
  up: (db: Db) => Promise<void>;
}

interface MigrationRecord {
  _id: string;
  appliedAt: Date;
}

/**
 * Automatski učitava sve numerisane migracije iz ovog foldera (npr. `001_...`, `002_...`)
 * sortirane po nazivu fajla.
 */
function loadMigrations(): MongoMigration[] {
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
      up: mod.up as (db: Db) => Promise<void>,
    };
  });
}

/**
 * Proverava u kolekciji `_migrations` da li je migracija sa zadatim ID-jem već izvršena.
 */
async function isMigrationApplied(db: Db, id: string): Promise<boolean> {
  const record = await db.collection<MigrationRecord>('_migrations').findOne({ _id: id });
  return record !== null;
}

/**
 * Upisuje zapis u kolekciju `_migrations` kao potvrdu da je migracija izvršena.
 */
async function markMigrationApplied(db: Db, id: string): Promise<void> {
  await db.collection<MigrationRecord>('_migrations').insertOne({
    _id: id,
    appliedAt: new Date(),
  });
}

/**
 * Povezuje se na MongoDB i redom izvršava sve migracije koje još nisu primenjene.
 */
export async function runMongoMigrations(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('Environment variable MONGO_URI is not set.');
  }

  const migrations = loadMigrations();
  const client = new MongoClient(uri);
  await client.connect();

  try {
    const db = client.db(process.env.MONGO_DB_NAME);

    for (const migration of migrations) {
      const alreadyApplied = await isMigrationApplied(db, migration.id);
      if (alreadyApplied) {
        console.log(`[Mongo] Skipping ${migration.id} (already applied)`);
        continue;
      }

      console.log(`[Mongo] Running ${migration.id}...`);
      await migration.up(db);
      await markMigrationApplied(db, migration.id);
      console.log(`[Mongo] Completed ${migration.id}`);
    }
  } finally {
    await client.close();
  }
}
