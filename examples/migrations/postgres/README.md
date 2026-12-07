# PostgreSQL (Neon) — Podešavanje besplatne baze

Drajver: `pg` (već instaliran u `package.json`)  
Besplatan provajder: [Neon](https://console.neon.tech/) (`https://console.neon.tech/`)

## 1. Kreiranje besplatne baze na Neon-u

1. Otvori [https://console.neon.tech/](https://console.neon.tech/) i napravi besplatan nalog (npr. preko GitHub-a).
2. Klikni na **New Project** (ili **Create a project**).
3. Izaberi:
   - **Postgres version**: podrazumevana (npr. 16 ili 17).
   - **Region**: najbliži region (npr. **Europe (Frankfurt)** — `aws-eu-central-1`).
4. Klikni **Create project**.
5. Na ekranu projekta klikni na **Connect** i kopiraj **Connection string** (radi i **Pooled** i **Direct** konekcija).

## 2. Primer promenljivih okruženja (`.env` / Render)

U fajlu `.env` (lokalno) ili u Render Dashboard-u pod **Environment** dodaj:

```env
DATABASE_URL=postgresql://neondb_owner:npg_PrimerLozinke123@ep-primer-baze-123456-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

## 3. Česte greške i napomene

- Zadrži `?sslmode=require` na kraju URL-a, jer Neon zahteva SSL konekciju.
- Ako koristiš lokalni PostgreSQL umesto Neon-a, koristi format: `postgresql://korisnik:lozinka@localhost:5432/naziv_baze`.

## 4. Povezivanje u projektu

1. Kopiraj folder `examples/migrations/postgres/` u `src/migrations/postgres/` (u ovom repozitorijumu je već kopiran kao podrazumevani primer).
2. Proveri da je u `src/migrate.ts` pozvana funkcija `await runPostgresMigrations();`.
3. Podesi `DATABASE_URL` u `.env` fajlu (lokalno) i u Render **Environment** podešavanjima.
4. Pokreni migracije lokalno za proveru:
   ```bash
   npm run migrate
   ```
