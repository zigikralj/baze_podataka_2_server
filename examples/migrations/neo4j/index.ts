/**
 * Primer praćenih (tracked / run-once) migracija za Neo4j.
 *
 * Drajver (već uključen u package.json): neo4j-driver
 *
 * Potrebne promenljive okruženja (.env / Render):
 *   NEO4J_URI=neo4j+s://xxxx.databases.neo4j.io
 *   NEO4J_USERNAME=neo4j
 *   NEO4J_PASSWORD=lozinka
 *
 * Nove migracije se dodaju kao zasebni numerisani fajlovi u ovom folderu
 * (npr. `003_naziv_migracije.ts`) koji eksportuju funkciju `up(session: Session)`.
 */
import fs from 'fs';
import path from 'path';
import neo4j, { Session } from 'neo4j-driver';

interface Neo4jMigration {
  id: string;
  up: (session: Session) => Promise<void>;
}

/**
 * Automatski učitava sve numerisane migracije iz ovog foldera (npr. `001_...`, `002_...`)
 * sortirane po nazivu fajla.
 */
function loadMigrations(): Neo4jMigration[] {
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
      up: mod.up as (session: Session) => Promise<void>,
    };
  });
}

/**
 * Kreira ograničenje jedinstvenosti za `Migration` čvorove ukoliko već ne postoji.
 */
async function ensureMigrationsConstraint(session: Session): Promise<void> {
  await session.run(
    'CREATE CONSTRAINT migration_id_unique IF NOT EXISTS FOR (m:Migration) REQUIRE m.id IS UNIQUE'
  );
}

/**
 * Proverava da li u graf bazi već postoji čvor `(:Migration { id })` za zadatu migraciju.
 */
async function isMigrationApplied(session: Session, id: string): Promise<boolean> {
  const result = await session.run(
    'MATCH (m:Migration { id: $id }) RETURN m.id LIMIT 1',
    { id }
  );
  return result.records.length > 0;
}

/**
 * Kreira čvor `(:Migration)` u graf bazi kao evidenciju da je migracija izvršena.
 */
async function markMigrationApplied(session: Session, id: string): Promise<void> {
  await session.run(
    'CREATE (:Migration { id: $id, appliedAt: datetime() })',
    { id }
  );
}

/**
 * Povezuje se na Neo4j bazu i redom izvršava sve migracije koje još nisu primenjene.
 */
export async function runNeo4jMigrations(): Promise<void> {
  const uri = process.env.NEO4J_URI;
  const username = process.env.NEO4J_USERNAME;
  const password = process.env.NEO4J_PASSWORD;

  if (!uri || !username || !password) {
    throw new Error('Environment variables NEO4J_URI, NEO4J_USERNAME, and NEO4J_PASSWORD must be set.');
  }

  const migrations = loadMigrations();
  const driver = neo4j.driver(uri, neo4j.auth.basic(username, password));
  const session = driver.session();

  try {
    await ensureMigrationsConstraint(session);

    for (const migration of migrations) {
      const alreadyApplied = await isMigrationApplied(session, migration.id);
      if (alreadyApplied) {
        console.log(`[Neo4j] Skipping ${migration.id} (already applied)`);
        continue;
      }

      console.log(`[Neo4j] Running ${migration.id}...`);
      await migration.up(session);
      await markMigrationApplied(session, migration.id);
      console.log(`[Neo4j] Completed ${migration.id}`);
    }
  } finally {
    await session.close();
    await driver.close();
  }
}
