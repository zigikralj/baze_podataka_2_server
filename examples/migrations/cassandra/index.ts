/**
 * Primer praćenih (tracked / run-once) migracija za Apache Cassandra / DataStax Astra DB.
 *
 * Drajver (već uključen u package.json): cassandra-driver
 *
 * Potrebne promenljive okruženja (.env / Render):
 *   1) Za DataStax Astra DB (cloud):
 *      CASSANDRA_KEYSPACE=default_keyspace
 *      CASSANDRA_TOKEN=AstraCS:...
 *      CASSANDRA_SECURE_CONNECT_BUNDLE=./secure-connect-bp2.zip
 *      (ili za Render: CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64=...)
 *
 *   2) Za lokalnu Cassandra instancu:
 *      CASSANDRA_CONTACT_POINTS=127.0.0.1
 *      CASSANDRA_LOCAL_DC=datacenter1
 *      CASSANDRA_KEYSPACE=bp2_keyspace
 *
 * Nove migracije se dodaju kao zasebni numerisani fajlovi u ovom folderu
 * (npr. `003_naziv_migracije.ts`) koji eksportuju funkciju `up(client: Client)`.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { Client } from 'cassandra-driver';

interface CassandraMigration {
  id: string;
  up: (client: Client) => Promise<void>;
}

/**
 * Automatski učitava sve numerisane migracije iz ovog foldera (npr. `001_...`, `002_...`)
 * sortirane po nazivu fajla.
 */
function loadMigrations(): CassandraMigration[] {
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
 * Kreira pomoćnu tabelu `_migrations` u Cassandri ukoliko već ne postoji.
 */
async function ensureMigrationsTable(client: Client): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id text PRIMARY KEY,
      applied_at timestamp
    );
  `);
}

/**
 * Proverava u tabeli `_migrations` da li je migracija sa zadatim ID-jem već izvršena.
 */
async function isMigrationApplied(client: Client, id: string): Promise<boolean> {
  const result = await client.execute(
    'SELECT id FROM _migrations WHERE id = ?;',
    [id],
    { prepare: true }
  );
  return result.rowLength > 0;
}

/**
 * Beleži u tabelu `_migrations` da je migracija sa zadatim ID-jem uspešno izvršena.
 */
async function markMigrationApplied(client: Client, id: string): Promise<void> {
  await client.execute(
    'INSERT INTO _migrations (id, applied_at) VALUES (?, toTimestamp(now()));',
    [id],
    { prepare: true }
  );
}

/**
 * Povezuje se na Cassandra klaster i redom izvršava sve migracije koje još nisu primenjene.
 */
export async function runCassandraMigrations(): Promise<void> {
  const keyspace = process.env.CASSANDRA_KEYSPACE;
  if (!keyspace) {
    throw new Error('Environment variable CASSANDRA_KEYSPACE is not set.');
  }

  const bundlePathEnv = process.env.CASSANDRA_SECURE_CONNECT_BUNDLE?.trim();
  const bundleBase64 = process.env.CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64?.trim();
  const token = process.env.CASSANDRA_TOKEN?.trim();

  const migrations = loadMigrations();
  let tempBundlePath: string | null = null;
  let client: Client;

  if (bundlePathEnv || bundleBase64) {
    if (!token) {
      throw new Error('Environment variable CASSANDRA_TOKEN is not set (required for Astra DB).');
    }

    let secureConnectBundle: string;
    if (bundlePathEnv) {
      secureConnectBundle = path.resolve(bundlePathEnv);
    } else {
      const generatedBundlePath = path.join(os.tmpdir(), `astra-scb-${process.pid}-${Date.now()}.zip`);
      fs.writeFileSync(generatedBundlePath, Buffer.from(bundleBase64!, 'base64'));
      tempBundlePath = generatedBundlePath;
      secureConnectBundle = generatedBundlePath;
    }

    client = new Client({
      cloud: { secureConnectBundle },
      credentials: {
        username: 'token',
        password: token,
      },
      keyspace,
    });
  } else {
    const contactPointsRaw = process.env.CASSANDRA_CONTACT_POINTS || '127.0.0.1';
    const localDataCenter = process.env.CASSANDRA_LOCAL_DC || 'datacenter1';

    client = new Client({
      contactPoints: contactPointsRaw.split(',').map((host) => host.trim()).filter(Boolean),
      localDataCenter,
      keyspace,
    });
  }

  try {
    await client.connect();
    await ensureMigrationsTable(client);

    for (const migration of migrations) {
      const alreadyApplied = await isMigrationApplied(client, migration.id);
      if (alreadyApplied) {
        console.log(`[Cassandra] Skipping ${migration.id} (already applied)`);
        continue;
      }

      console.log(`[Cassandra] Running ${migration.id}...`);
      await migration.up(client);
      await markMigrationApplied(client, migration.id);
      console.log(`[Cassandra] Completed ${migration.id}`);
    }
  } finally {
    await client.shutdown();
    if (tempBundlePath) {
      fs.rmSync(tempBundlePath, { force: true });
    }
  }
}
