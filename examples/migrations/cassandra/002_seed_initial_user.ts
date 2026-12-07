import { Client } from 'cassandra-driver';

export async function up(client: Client): Promise<void> {
  await client.execute(
    'INSERT INTO users (id, email, name) VALUES (?, ?, ?);',
    ['1', 'student@example.com', 'Student'],
    { prepare: true }
  );
}
