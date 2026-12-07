import { Client } from 'cassandra-driver';

export async function up(client: Client): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY,
      email text,
      name text
    );
  `);
}
