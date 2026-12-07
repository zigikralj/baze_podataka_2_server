import type { RedisClient } from './index';

export async function up(client: RedisClient): Promise<void> {
  await client.set(
    'user:1',
    JSON.stringify({ id: 1, email: 'student@example.com', name: 'Student' })
  );
}
