# Baze Podataka 2 API Server

Minimalni Node.js + Express 5 + TypeScript backend pripremljen za deploy na [Render](https://render.com).

## Pokretanje lokalno

> **Napomena:** Za lokalni rad (`localhost`) sa rutama koje koriste bazu podataka (npr. `GET /users`) i za pokretanje migracija, **preporuka je da baza bude pokrenuta lokalno u Docker-u** (osnovne rute `/`, `/health` i `/hello` rade i bez baze).
>
> Tehnički je moguće iz `.env` fajla povezati `localhost` direktno na cloud bazu (npr. Neon), **ali se to ne preporučuje** zbog ograničenja besplatnih (free tier) paketa (broj sati rada, zahteva i skladišta), kao i rizika od slučajne izmene produkcionih podataka.

1. Instaliraj zavisnosti:
   ```bash
   npm install
   ```

2. Pokreni bazu podataka u Docker-u (podrazumevani primer u projektu koristi PostgreSQL):
   ```bash
   docker run --name bp2-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bp2 -p 5432:5432 -d postgres:16
   ```
   *(Ako si kontejner već ranije kreirao, samo ga ponovo pokreni sa `docker start bp2-postgres`. Ako projekat koristi drugu bazu iz `examples/migrations/` — MongoDB, Redis, Cassandra ili Neo4j — pokreni odgovarajući Docker kontejner za tu bazu.)*

3. Napravi `.env` fajl na osnovu šablona i podesi konekciju ka lokalnoj Docker bazi:
   ```bash
   cp .env.example .env
   ```
   *(Na Windows CMD-u koristi `copy .env.example .env`; u PowerShell-u, macOS-u i Linux-u radi `cp`.)*
   U `.env` fajlu otkomentariši i podesi `DATABASE_URL` (ili promenljive za bazu koju koristiš):
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bp2
   ```

4. Pokreni migracije baze podataka (kreira tabele i inicijalne podatke u lokalnoj Docker bazi):
   ```bash
   npm run migrate
   ```

5. Pokreni razvojni server (automatski restartuje pri izmeni koda):
   ```bash
   npm run dev
   ```

6. Kompajliraj TypeScript u JavaScript (`dist/`):
   ```bash
   npm run build
   ```

7. Pokreni produkcioni server:
   ```bash
   npm start
   ```

## Rute (Endpoints)

| Metoda | Putanja | Opis | Primer odgovora |
|---|---|---|---|
| `GET` | `/` | Provera da li server radi | `{"message":"API is running"}` |
| `GET` | `/health` | Health check za Render | `{"status":"ok"}` |
| `GET` | `/hello` | Primer rute (opcioni parametar `?name=...`) | `{"message":"Hello, World!"}` |
| `GET` | `/users` | Vraća listu korisnika iz baze (`email` i `name`) | `[{"email":"122-2025@pmf.kg.ac.rs","name":"Nemanja Stanojevic"}]` |

### Primeri poziva (Render)

Primeri `curl` poziva ka deploy-ovanom serveru (`https://baze-podataka-2-server.onrender.com`):

```bash
# Provera zdravlja servera
curl -i https://baze-podataka-2-server.onrender.com/health

# Primer rute sa query parametrom
curl -i "https://baze-podataka-2-server.onrender.com/hello?name=Darkness%20my%20old%20friend"

# Lista korisnika iz baze
curl -i https://baze-podataka-2-server.onrender.com/users
```

## Migracije baze podataka

Projekat sadrži praćeni (tracked / run-once) mehanizam za migracije u [`src/migrate.ts`](src/migrate.ts), gde se svaka migracija izvršava samo jednom i beleži u bazi (`_migrations`).

Svi drajveri za podržane baze su već uključeni u [`package.json`](package.json) (studenti mogu kasnije obrisati one koje ne koriste):
- `examples/migrations/postgres/` (`pg`)
- `examples/migrations/mongo/` (`mongodb`)
- `examples/migrations/redis/` (`redis`)
- `examples/migrations/cassandra/` (`cassandra-driver`)
- `examples/migrations/neo4j/` (`neo4j-driver`)

Koraci za podešavanje (svaki folder u `examples/migrations/<baza>/` sadrži `README.md` sa uputstvom za besplatan cloud provajder i primerima promenljivih okruženja):
1. Kopiraj folder za bazu koju koristiš iz `examples/migrations/<baza>/` u `src/migrations/<baza>/`.
2. Nove migracije dodaj kao zasebne numerisane `.ts` fajlove unutar `src/migrations/<baza>/` (npr. `003_naziv_migracije.ts`) koji eksportuju `export async function up(...)` (loader ih automatski pronalazi i izvršava po redosledu).
3. Importuj i pozovi `run<Baza>Migrations()` unutar [`src/migrate.ts`](src/migrate.ts).
4. Pokreni ručno lokalno pomoću `npm run migrate` (na Renderu se izvršava automatski pre starta servera).

## Deploy na Render

1. Prijavi se na [Render Dashboard](https://dashboard.render.com/).
2. Izaberi **New** -> **Blueprint** (ili **Web Service**) i poveži GitHub repozitorijum.
3. Render automatski prepoznaje `render.yaml`:
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `node dist/migrate.js && node dist/index.js`
   - **Health Check Path**: `/health`
4. U Render Dashboard-u pod **Environment** podesi promenljivu `CORS_ORIGIN` na osnovni origin svog GitHub Pages sajta (npr. `https://<username>.github.io`, bez imena repozitorijuma).

Detaljno uputstvo za povezivanje sa GitHub-om, podešavanje promenljivih okruženja i automatski deploy nalazi se u [RENDER.md](RENDER.md), a uputstvo za podešavanje i proveru Render aplikacije sa GitHub strane u [GITHUB.md](GITHUB.md).
