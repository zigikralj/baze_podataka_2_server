# Neo4j (AuraDB) — Podešavanje besplatne baze

Drajver: `neo4j-driver` (već instaliran u `package.json`)  
Besplatan provajder: [Neo4j AuraDB](https://console.neo4j.io/) (`https://console.neo4j.io/`)

## 1. Kreiranje besplatne baze na Neo4j AuraDB

1. Otvori [https://console.neo4j.io/](https://console.neo4j.io/) i napravi besplatan nalog.
2. Klikni na **Create instance** i izaberi **AuraDB Free**.
3. Izaberi najbliži region (npr. Europe) i klikni **Create**.
4. **Odmah sačuvaj ili preuzmi kredencijale** (`.txt` fajl) koji se prikažu prilikom kreiranja — lozinka se prikazuje samo jednom (kasnije je moguće samo resetovati je).
5. Sačekaj 1–2 minuta dok status instance ne postane **Running**.

## 2. Primer promenljivih okruženja (`.env` / Render)

U fajlu `.env` (lokalno) ili u Render Dashboard-u pod **Environment** dodaj:

```env
NEO4J_URI=neo4j+s://a1b2c3d4.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=tvoja_generisana_aura_lozinka
```

## 3. Česte greške i napomene

- Nazivi promenljivih (`NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`) direktno odgovaraju `.txt` fajlu koji preuzmeš iz Neo4j Aura konzole.
- Besplatne AuraDB Free instance se automatski pauziraju posle perioda neaktivnosti; ako konekcija ne uspe, proveri u [Aura konzoli](https://console.neo4j.io/) da li je instanca pauzirana i klikni **Resume**.
- Ne komituj fajlove sa pravim kredencijalima na GitHub.

## 4. Povezivanje u projektu

1. Kopiraj folder `examples/migrations/neo4j/` u `src/migrations/neo4j/`.
2. U `src/migrate.ts` importuj `runNeo4jMigrations` iz `./migrations/neo4j` i pozovi `await runNeo4jMigrations();`.
3. Podesi `NEO4J_URI`, `NEO4J_USERNAME` i `NEO4J_PASSWORD` u `.env` fajlu (lokalno) i u Render **Environment** podešavanjima.
4. Pokreni migracije lokalno za proveru:
   ```bash
   npm run migrate
   ```
