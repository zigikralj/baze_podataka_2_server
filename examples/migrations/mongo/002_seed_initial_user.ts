import { Db } from 'mongodb';

export async function up(db: Db): Promise<void> {
  await db.collection('users').updateOne(
    { email: 'student@example.com' },
    {
      $setOnInsert: {
        email: 'student@example.com',
        name: 'Student',
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );
}
