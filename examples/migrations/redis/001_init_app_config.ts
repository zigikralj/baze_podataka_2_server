import type { RedisClient } from './index';

export async function up(client: RedisClient): Promise<void> {
  await client.hSet('app:config', {
    appName: 'BP2',
    version: '1.0',
  });
}
