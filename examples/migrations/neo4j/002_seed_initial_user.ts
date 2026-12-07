import { Session } from 'neo4j-driver';

export async function up(session: Session): Promise<void> {
  await session.run(
    'MERGE (u:User { email: $email }) SET u.name = $name',
    { email: 'student@example.com', name: 'Student' }
  );
}
