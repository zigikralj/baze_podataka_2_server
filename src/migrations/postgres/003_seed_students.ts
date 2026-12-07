import { Client } from 'pg';

interface StudentSeed {
  email: string;
  name: string;
}

const students: StudentSeed[] = [
  { email: '122-2025@pmf.kg.ac.rs', name: 'Nemanja Stanojevic' },
  { email: '101-2025@pmf.kg.ac.rs', name: 'Marko Petrovic' },
  { email: '104-2025@pmf.kg.ac.rs', name: 'Jelena Jovanovic' },
  { email: '108-2025@pmf.kg.ac.rs', name: 'Stefan Nikolic' },
  { email: '115-2025@pmf.kg.ac.rs', name: 'Milica Djordjevic' },
  { email: '119-2025@pmf.kg.ac.rs', name: 'Nikola Stojanovic' },
  { email: '127-2025@pmf.kg.ac.rs', name: 'Ana Ilic' },
  { email: '133-2025@pmf.kg.ac.rs', name: 'Luka Pavlovic' },
  { email: '140-2025@pmf.kg.ac.rs', name: 'Teodora Markovic' },
  { email: '148-2025@pmf.kg.ac.rs', name: 'Aleksandar Simic' },
];

export async function up(client: Client): Promise<void> {
  for (const student of students) {
    await client.query(
      `INSERT INTO users (email, name) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING;`,
      [student.email, student.name]
    );
  }
}
