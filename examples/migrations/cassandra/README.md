# Apache Cassandra (DataStax Astra DB) — Podešavanje besplatne baze

Drajver: `cassandra-driver` (već instaliran u `package.json`)  
Besplatan provajder: [DataStax Astra DB](https://astra.datastax.com/) (`https://astra.datastax.com/`)

## 1. Kreiranje besplatne baze na Astra DB-u

1. Otvori [https://astra.datastax.com/](https://astra.datastax.com/) i napravi besplatan nalog.
2. Klikni **Create Database** (izaberi **Serverless / Free** plan):
   - Unesi naziv baze i **Keyspace** naziv (npr. `default_keyspace` ili `bp2_keyspace`).
   - Izaberi cloud provajdera i najbliži region (npr. Europe).
   - Sačekaj par minuta dok status baze ne postane **Active**.
3. Generiši **Application Token**:
   - Na stranici baze (ili pod **Organization Settings -> Token Management**) klikni **Generate Token**.
   - Izaberi ulogu **Database Administrator** (ili **Read/Write**) i sačuvaj token koji počinje sa `AstraCS:...`.
4. Preuzmi **Secure Connect Bundle**:
   - Na stranici baze otvori tab **Connect** -> **Drivers** -> **Node.js**.
   - Klikni **Download Bundle** i preuzmi `.zip` fajl (npr. `secure-connect-bp2.zip`).

## 2. Primer promenljivih okruženja (`.env` / Render)

### Za lokalni razvoj (Astra DB sa lokalnim `.zip` fajlom)

Sačuvaj preuzeti `.zip` fajl u korenu projekta (nemoj ga komitovati u Git) i u `.env` dodaj:

```env
CASSANDRA_KEYSPACE=default_keyspace
CASSANDRA_TOKEN=AstraCS:primerTokena1234567890abcdef
CASSANDRA_SECURE_CONNECT_BUNDLE=./secure-connect-bp2.zip
```

### Za Render / cloud deploy (Astra DB preko Base64 promenljive)

Pošto se `.zip` fajl ne komituje u Git, konvertuj ga u Base64 string u terminalu:

- **macOS:**
  ```bash
  base64 -i secure-connect-bp2.zip | tr -d '\n'
  ```
- **Linux:**
  ```bash
  base64 -w 0 secure-connect-bp2.zip
  ```
- **Windows (PowerShell):**
  ```powershell
  [Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path .\secure-connect-bp2.zip).Path))
  ```
  *(Da rezultat odmah kopiraš u clipboard, na kraj dodaj `| Set-Clipboard`.)*
- **Windows (CMD) ili bilo koji OS (preko Node.js):**
  ```cmd
  node -e "console.log(require('fs').readFileSync('secure-connect-bp2.zip').toString('base64'))"
  ```

Zatim u Render Dashboard-u pod **Environment** dodaj dobijeni string u `CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64`:

```env
CASSANDRA_KEYSPACE=default_keyspace
CASSANDRA_TOKEN=AstraCS:primerTokena1234567890abcdef
CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64=UEsDBBQAAAAIA...
```

### Alternativa: lokalna Cassandra instanca (npr. Docker)

Ako ne koristiš Astra DB već lokalnu Cassandru, `CASSANDRA_TOKEN` i bundle nisu potrebni:

```env
CASSANDRA_CONTACT_POINTS=127.0.0.1
CASSANDRA_LOCAL_DC=datacenter1
CASSANDRA_KEYSPACE=bp2_keyspace
```

## 3. Česte greške i napomene

- **Nikada** ne komituj `secure-connect-*.zip` fajl niti `CASSANDRA_TOKEN` u Git (bundle sadrži privatne mTLS ključeve za pristup bazi); dodaj `secure-connect-*.zip` u `.gitignore` ako ga držiš lokalno.
- Za Astra DB keyspace mora već postojati u Astra konzoli (npr. `default_keyspace` koji se kreira uz bazu).
- U `CASSANDRA_SECURE_CONNECT_BUNDLE_BASE64` ne sme biti novih redova — zato se na macOS/Linux-u koristi `tr -d '\n'` / `-w 0`, dok navedene Windows (PowerShell / Node.js) komande automatski vraćaju Base64 u jednom redu.

## 4. Povezivanje u projektu

1. Kopiraj folder `examples/migrations/cassandra/` u `src/migrations/cassandra/`.
2. U `src/migrate.ts` importuj `runCassandraMigrations` iz `./migrations/cassandra` i pozovi `await runCassandraMigrations();`.
3. Podesi odgovarajuće promenljive okruženja u `.env` (lokalno) i u Render **Environment** podešavanjima.
4. Pokreni migracije lokalno za proveru:
   ```bash
   npm run migrate
   ```
