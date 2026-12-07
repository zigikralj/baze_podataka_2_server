# Baze Podataka 2 API Server

Minimalni Node.js + Express 5 + TypeScript backend pripremljen za deploy na [Render](https://render.com).

## Pokretanje lokalno

1. Instaliraj zavisnosti:
   ```bash
   npm install
   ```

2. Opciono podesi `.env` fajl:
   ```bash
   cp .env.example .env
   ```

3. Pokreni razvojni server (automatski restartuje pri izmeni koda):
   ```bash
   npm run dev
   ```

4. Kompajliraj TypeScript u JavaScript (`dist/`):
   ```bash
   npm run build
   ```

5. Pokreni produkcioni server:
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
