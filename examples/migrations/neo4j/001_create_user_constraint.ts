import { Session } from 'neo4j-driver';

export async function up(session: Session): Promise<void> {
  await session.run(
    'CREATE CONSTRAINT user_email_unique IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE'
  );
}
