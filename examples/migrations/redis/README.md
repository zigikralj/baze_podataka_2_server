# Redis (Upstash) — Podešavanje besplatne baze

Drajver: `redis` (već instaliran u `package.json`)  
Besplatan provajder: [Upstash](https://console.upstash.com/) (`https://console.upstash.com/`)

## 1. Kreiranje besplatne baze na Upstash-u

1. Otvori [https://console.upstash.com/](https://console.upstash.com/) i napravi besplatan nalog.
2. Idi na **Redis** -> **Create Database**.
3. Izaberi naziv, najbliži region (npr. **eu-central-1**) i **Free** plan.
4. Otvori kreiranu bazu -> klikni **Connect** (ili tab **Details**) i kopiraj **Redis URL** (počinje sa `rediss://default:...`).

## 2. Primer promenljivih okruženja (`.env` / Render)

U fajlu `.env` (lokalno) ili u Render Dashboard-u pod **Environment** dodaj:

```env
REDIS_URL=rediss://default:AUx1AAIjcDE2MzQ1Njc4OTA@primer-baze-12345.upstash.io:6379
```

## 3. Česte greške i napomene

- Upstash zahteva TLS, pa URL **mora** da počinje sa `rediss://` (sa dva `s`).
- Nemoj koristiti REST URL (`https://...` / `UPSTASH_REDIS_REST_URL`), jer Node `redis` drajver koristi TCP/TLS Redis protokol (`rediss://`).
- Ako koristiš lokalni Redis umesto Upstash-a, koristi format: `redis://localhost:6379`.

## 4. Povezivanje u projektu

1. Kopiraj folder `examples/migrations/redis/` u `src/migrations/redis/`.
2. U `src/migrate.ts` importuj `runRedisMigrations` iz `./migrations/redis` i pozovi `await runRedisMigrations();`.
3. Podesi `REDIS_URL` u `.env` fajlu (lokalno) i u Render **Environment** podešavanjima.
4. Pokreni migracije lokalno za proveru:
   ```bash
   npm run migrate
   ```
