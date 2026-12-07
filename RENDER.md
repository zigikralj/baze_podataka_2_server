# Render — Podešavanje okruženja i povezivanje sa GitHub-om

Ovaj vodič detaljno objašnjava kako da povežeš GitHub repozitorijum sa [Render](https://render.com) platformom, podesiš promenljive okruženja (**Environment Variables**) i automatizuješ deploy ovog Node.js + Express 5 + TypeScript backend servera.

---

## 1. Preduslovi

Pre početka potrebno je da imaš:

- **GitHub nalog** i repozitorijum sa ovim projektom (npr. na grani `main`).
- **Render nalog** (besplatan plan na [render.com](https://render.com) — najlakše je prijaviti se direktno putem GitHub-a).
- **Podešenu cloud bazu podataka** (ako aplikacija koristi bazu). Uputstva za besplatne cloud provajdere nalaze se u folderu `examples/migrations/`:
  - [PostgreSQL (Neon)](examples/migrations/postgres/README.md)
  - [MongoDB (MongoDB Atlas)](examples/migrations/mongo/README.md)
  - [Redis (Upstash)](examples/migrations/redis/README.md)
  - [Apache Cassandra (DataStax Astra DB)](examples/migrations/cassandra/README.md)
  - [Neo4j (AuraDB)](examples/migrations/neo4j/README.md)

---

## 2. Povezivanje Render-a sa GitHub nalogom

1. Otvori [Render Dashboard](https://dashboard.render.com/) i prijavi se pomoću dugmeta **GitHub** (ili poveži GitHub naknadno u **Account Settings -> GitHub**).
2. Kada Render zatraži pristup repozitorijumima, klikni na **Configure GitHub App** (ili **Connect GitHub account**).
3. Na GitHub stranici za autorizaciju izaberi jednu od opcija:
   - **All repositories** — Render vidi sve tvoje javne i privatne repozitorijume, ili
   - **Only select repositories** — izaberi konkretan backend repozitorijum (preporučeno ako želiš strožu kontrolu pristupa).
4. Potvrdi izmene klikom na **Save / Install**.

> **Napomena:** Render podržava i **javne** i **privatne** GitHub repozitorijume, sve dok Render GitHub App ima dozvolu za taj repozitorijum. Ako kasnije napraviš novi repozitorijum i ne vidiš ga na Render-u, proveri **Configure GitHub App** podešavanja na GitHub-u (detaljnije u [GITHUB.md](GITHUB.md)).

---

## 3. Kreiranje servisa iz GitHub repozitorijuma

Postoje dva načina da pokreneš projekat na Render-u: preko **Blueprint** fajla [`render.yaml`](render.yaml) (preporučeno) ili ručnim kreiranjem **Web Service**-a.

### Opcija 1 (Preporučeno): Blueprint (`render.yaml`)

Ovaj repozitorijum već sadrži konfiguracioni fajl [`render.yaml`](render.yaml), pa Render može sam da popuni sva podešavanja:

1. U [Render Dashboard](https://dashboard.render.com/)-u klikni **New** -> **Blueprint**.
2. Pronađi svoj GitHub repozitorijum i klikni **Connect**.
3. Proveri da li je izabrana grana `main` (ili grana na kojoj radiš).
4. Kada Render zatraži unos promenljivih označenih sa `sync: false`, unesi vrednost za `CORS_ORIGIN` (detalji u sekciji 4).
5. Izaberi **Free** plan (ako se traži potvrda plana) i klikni **Apply**.

Šta svako polje u [`render.yaml`](render.yaml) radi:

```yaml
services:
  - type: web
    name: baze-podataka-2-server
    env: node
    buildCommand: npm install && npm run build
    startCommand: node dist/migrate.js && node dist/index.js
    healthCheckPath: /health
    envVars:
      - key: CORS_ORIGIN
        sync: false
```

- `type: web` — Kreira javno dostupan Web Service sa HTTPS adresom (`https://<naziv>.onrender.com`).
- `name: baze-podataka-2-server` — Podrazumevani naziv servisa na Render-u (možeš ga promeniti).
- `env: node` — Pokreće Node.js okruženje.
- `buildCommand: npm install && npm run build` — Instalira npm pakete i kompajlira TypeScript (`tsc`) u `dist/` folder.
- `startCommand: node dist/migrate.js && node dist/index.js` — Prvo izvršava migracije baze podataka; ako migracije ne uspeju, server se neće pokrenuti (što sprečava rad aplikacije nad neispravnom šemom baze). Tek nakon uspešnih migracija pokreće se Express server.
- `healthCheckPath: /health` — Render periodično i tokom svakog deploy-a poziva `GET /health` (očekuje HTTP `200` i `{"status":"ok"}`) pre nego što preusmeri saobraćaj na novu verziju.
- `envVars` (`CORS_ORIGIN` sa `sync: false`) — Govori Render-u da vrednost za `CORS_ORIGIN` ne čuva u Git-u, već da je uneseš ručno u Render Dashboard-u.

### Opcija 2: Ručno kreiranje (`New -> Web Service`)

Ako ne koristiš Blueprint, idi na **New** -> **Web Service**, poveži GitHub repozitorijum i ručno unesi sledeća podešavanja:

| Polje | Vrednost |
|---|---|
| **Language / Runtime** | `Node` |
| **Branch** | `main` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `node dist/migrate.js && node dist/index.js` |
| **Instance Type** | `Free` |
| **Health Check Path** *(pod Advanced)* | `/health` |

---

## 4. Podešavanje promenljivih okruženja (Environment Variables)

Da bi dodao ili izmenio promenljive okruženja na Render-u:

1. Otvori svoj servis u [Render Dashboard](https://dashboard.render.com/)-u.
2. U levom meniju izaberi **Environment**.
3. Klikni **Add Environment Variable** (ili **Add from .env** ako lepiš više promenljivih odjednom).
4. Unesi parove `KEY` / `VALUE` i klikni **Save Changes**.

> **Napomena:** Čuvanje izmena u sekciji **Environment** automatski pokreće novi deploy servisa kako bi nove vrednosti stupile na snagu.

### Aplikacione promenljive

- **`PORT`** — **Nemoj** ručno podešavati na Render-u. Render automatski dodeljuje port okruženju, a [`src/index.ts`](src/index.ts) ga čita preko `process.env.PORT || 5000`.
- **`CORS_ORIGIN`** — Lista dozvoljenih frontend domena odvojenih zarezom. Funkcija `getCorsOptions()` u [`src/index.ts`](src/index.ts) razdvaja vrednosti po zarezu, uklanja razmake i briše završnu kosu crtu (`/`).
  - **Važno za GitHub Pages:** Unosi se **samo osnovni origin** (`https://<username>.github.io`), **bez** imena repozitorijuma i bez `/` na kraju (ispravno: `https://student.github.io`, pogrešno: `https://student.github.io/moj-projekat`).
  - **Primer za lokalni razvoj + GitHub Pages:**
    ```env
    CORS_ORIGIN=http://localhost:3000,https://<username>.github.io
    ```
    *(Ako koristiš Vite za frontend, lokalni origin je obično `http://localhost:5173`.)*
  - Ako `CORS_ORIGIN` ostane prazan ili nije postavljen, server dozvoljava zahteve sa svih domena (korisno samo za brzo testiranje, nije preporučljivo za produkciju).

### Promenljive za baze podataka

Dodaj samo promenljive za bazu koju tvoj projekat zaista koristi (pogledaj i [`src/migrate.ts`](src/migrate.ts) i [`.env.example`](.env.example)):

| Baza (Provajder) | Promenljive na Render-u | Važne napomene | Uputstvo |
|---|---|---|---|
| **PostgreSQL** (Neon) | `DATABASE_URL` | Zadrži `?sslmode=require` na kraju URL-a. | [postgres/README.md](examples/migrations/postgres/README.md) |
| **MongoDB** (Atlas) | `MONGO_URI`, `MONGO_DB_NAME` *(opciono)* | U Atlas-u pod **Network Access** dodaj `0.0.0.0/0` da bi Render mogao da se poveže. | [mongo/README.md](examples/migrations/mongo/README.md) |
| **Redis** (Upstash) | `REDIS_URL` | Upstash zahteva TLS — koristi `rediss://` protokol, ne REST URL. | [redis/README.md](examples/migrations/redis/README.md) |
| **Cassandra** (Astra DB) | `CASSANDRA_KEYSPACE`, `CASSANDRA_TOKEN`, `CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64` | Na Render-u koristi Base64 string bundle-a umesto lokalnog `.zip` fajla. | [cassandra/README.md](examples/migrations/cassandra/README.md) |
| **Neo4j** (AuraDB) | `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD` | Besplatne AuraDB instance se automatski pauziraju pri neaktivnosti (**Resume** u Aura konzoli). | [neo4j/README.md](examples/migrations/neo4j/README.md) |

### Bezbednost kredencijala

- Fajl `.env` je već isključen iz Git-a u [`.gitignore`](.gitignore) — **nikada** ne komituj `.env`, lozinke, tokene niti `secure-connect-*.zip` fajlove na GitHub.
- Produkcijske tajne čuvaj isključivo u **Environment** podešavanjima na Render Dashboard-u.
- Ako u [`render.yaml`](render.yaml) dodaješ nove promenljive koje sadrže osetljive podatke, uvek koristi `sync: false` umesto upisivanja vrednosti u YAML fajl.

---

## 5. Automatski deploy i rad sa GitHub-om (CI/CD tok)

Podrazumevano je na Render servisu uključena opcija **Auto-Deploy** (**Settings -> Build & Deploy -> Auto-Deploy: On Commit**).

Svaki put kada uradiš `git push` na praćenu granu (npr. `main`), Render automatski pokreće sledeći tok:

1. Preuzima najnoviji commit sa GitHub-a.
2. Izvršava `npm install && npm run build` (kompajlira TypeScript u `dist/`).
3. Izvršava `node dist/migrate.js` (pokreće samo one migracije koje još nisu zabeležene u `_migrations`).
4. Pokreće `node dist/index.js`.
5. Proverava `GET /health` rutu — ako vrati `200 OK`, preusmerava saobraćaj na novu verziju; ako build, migracija ili health check ne uspe, stara verzija servera ostaje aktivna.

### Dodatne GitHub / Deploy opcije

- **Ručni deploy (Manual Deploy):** U vrhu stranice servisa klikni **Manual Deploy** -> **Deploy latest commit** (ili **Clear build cache & deploy** ako želiš čist build bez keširanih paketa).
- **Promena grane ili isključivanje Auto-Deploy-a:** U **Settings -> Build & Deploy** možeš promeniti **Branch** ili prebaciti **Auto-Deploy** na *Off* ako želiš da deploy pokrećeš isključivo ručno.
- **Blueprint sinhronizacija:** Ako si servis kreirao preko Blueprint-a, izmene u [`render.yaml`](render.yaml) koje pošalješ na GitHub automatski se primenjuju na servis.

---

## 6. Provera rada i logovi

Kada status deploy-a postane **Live**, Render prikazuje javni URL servisa (npr. `https://baze-podataka-2-server.onrender.com`). Rad servera možeš proveriti u browser-u ili preko `curl`-a:

- `GET https://<tvoj-servis>.onrender.com/` -> `{"message":"API is running"}`
- `GET https://<tvoj-servis>.onrender.com/health` -> `{"status":"ok"}`
- `GET https://<tvoj-servis>.onrender.com/hello?name=Render` -> `{"message":"Hello, Render!"}`

Za praćenje izvršavanja i grešaka:
- **Logs** tab u Render Dashboard-u prikazuje konzolni izlaz build-a, migracija (`Running migrations...`) i samog servera (`Server running on port ...`).
- **Events** tab prikazuje istoriju svih GitHub commit-a, deploy-a i restarta servisa.

---

## 7. Ograničenja Free plana i česti problemi

- **Cold start (sporo prvo učitavanje):** Besplatni Render Web Service se automatski uspava nakon ~15 minuta bez saobraćaja. Prvi sledeći zahtev može trajati 30–60 sekundi dok se instanca ponovo ne pokrene.
- **Efemerni fajl sistem:** Fajlovi upisani na disk tokom rada servera brišu se pri svakom restartu ili novom deploy-u. Sve trajne podatke čuvaj u eksternoj bazi podataka, a konfiguracione fajlove (poput Astra DB bundle-a) prosleđuj kroz promenljive okruženja (`CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64`).
- **Deploy pada na koraku `node dist/migrate.js`:**
  - Proveri da li su sve potrebne promenljive za bazu unete u Render **Environment** podešavanjima.
  - Podrazumevano [`src/migrate.ts`](src/migrate.ts) poziva `runPostgresMigrations()`. Ako koristiš drugu bazu (MongoDB, Redis, Cassandra, Neo4j), proveri da li si u [`src/migrate.ts`](src/migrate.ts) zamenio poziv odgovarajućom funkcijom.
  - Proveri mrežni pristup bazi (npr. `0.0.0.0/0` u MongoDB Atlas-u) i da li je baza aktivna (npr. da Neo4j AuraDB Free nije pauzirana).
- **CORS greška u browser-u sa GitHub Pages:** Proveri da je `CORS_ORIGIN` na Render-u podešen na osnovni origin (`https://<username>.github.io`) bez imena repozitorijuma i da su izmene sačuvane.
- **TypeScript build greška na Render-u:** Pre svakog `git push`-a pokreni `npm run build` lokalno da proveriš da nema grešaka u tipovima ili importima.
