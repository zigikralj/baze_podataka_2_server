# MongoDB (MongoDB Atlas) — Podešavanje besplatne baze

Drajver: `mongodb` (već instaliran u `package.json`)  
Besplatan provajder: [MongoDB Atlas](https://cloud.mongodb.com/) (`https://cloud.mongodb.com/`)

## 1. Kreiranje besplatnog klastera na MongoDB Atlas-u

1. Otvori [https://cloud.mongodb.com/](https://cloud.mongodb.com/) i napravi besplatan nalog.
2. Kreiraj projekat i novi klaster na **M0 (Free)** planu, pa izaberi najbliži region (npr. **Frankfurt / eu-central-1**).
3. U levom meniju otvori **Security -> Database Access**:
   - Klikni **Add New Database User**.
   - Unesi korisničko ime i lozinku (preporuka: bez specijalnih znakova poput `@`, `:`, `/`, `#`, `%`).
   - Pod **Database User Privileges** izaberi **Read and write to any database** i sačuvaj.
4. U levom meniju otvori **Security -> Network Access**:
   - Klikni **Add IP Address** -> **Allow Access from Anywhere** (`0.0.0.0/0`) i potvrdi. Ovo je neophodno da bi Render mogao da se poveže na bazu.
5. Vrati se na **Deployment -> Database** (Clusters), klikni **Connect** -> **Drivers** -> **Node.js**.
6. Kopiraj connection string i zameni `<db_password>` svojom lozinkom.

## 2. Primer promenljivih okruženja (`.env` / Render)

U fajlu `.env` (lokalno) ili u Render Dashboard-u pod **Environment** dodaj:

```env
MONGO_URI=mongodb+srv://korisnik:tvoja_lozinka@cluster0.ab12c.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGO_DB_NAME=bp2_baza
```

(`MONGO_DB_NAME` je opciono ako je ime baze već navedeno u `MONGO_URI` putanji, npr. `...mongodb.net/bp2_baza?...`.)

## 3. Česte greške i napomene

- Ako lozinka sadrži specijalne karaktere (`@`, `:`, `/`, `#`, `%`), mora biti URL-enkodirana (npr. `@` -> `%40`) ili koristi samo slova i brojeve.
- Ako zaboraviš `0.0.0.0/0` u **Network Access**, server na Render-u će dobijati timeout pri povezivanju.

## 4. Povezivanje u projektu

1. Kopiraj folder `examples/migrations/mongo/` u `src/migrations/mongo/`.
2. U `src/migrate.ts` importuj `runMongoMigrations` iz `./migrations/mongo` i pozovi `await runMongoMigrations();`.
3. Podesi `MONGO_URI` (i opciono `MONGO_DB_NAME`) u `.env` fajlu (lokalno) i u Render **Environment** podešavanjima.
4. Pokreni migracije lokalno za proveru:
   ```bash
   npm run migrate
   ```
