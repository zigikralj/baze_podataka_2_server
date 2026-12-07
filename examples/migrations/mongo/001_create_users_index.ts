import { Db } from 'mongodb';

export async function up(db: Db): Promise<void> {
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
}
