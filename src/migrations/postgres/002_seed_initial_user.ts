import { Client } from 'pg';

export async function up(client: Client): Promise<void> {
  await client.query(
    `INSERT INTO users (email, name) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING;`,
    ['student@example.com', 'Student']
  );
}
