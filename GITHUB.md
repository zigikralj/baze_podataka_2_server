# GitHub — Podešavanje i provera Render aplikacije u repozitorijumu

Ovaj vodič objašnjava kako da podesiš, proveriš i održavaš **Render GitHub App** integraciju direktno iz **GitHub** perspektive — kroz podešavanja tvog GitHub naloga, samog repozitorijuma, organizacije, commit statusa i bezbednosti fajlova.

> **Napomena:** Za podešavanje na strani Render-a (kreiranje Blueprint-a, promenljive okruženja, migracije i pregled logova na Render Dashboard-u), pogledaj [`RENDER.md`](RENDER.md).

---

## 1. Kako funkcioniše Render aplikacija na GitHub-u

Render se povezuje sa tvojim repozitorijumom preko zvanične **Render GitHub App** aplikacije ([github.com/apps/render](https://github.com/apps/render)), a ne preko ručnih Deploy Key ključeva ili ručno dodatih webhook-ova.

Na GitHub-u je važno razlikovati dve sekcije u podešavanjima naloga (`Settings -> Applications`):

| Sekcija na GitHub-u | Čemu služi | Šta znači za Render |
|---|---|---|
| **Authorized GitHub Apps** | OAuth autentifikacija (*Sign in with GitHub*) | Omogućava ti da se prijaviš na Render putem GitHub naloga. Ne daje pristup pojedinačnim repozitorijumima za deploy. |
| **Installed GitHub Apps** | Dozvole nad repozitorijumima i ugrađeni eventi | Određuje koje repozitorijume Render može da čita i kada dobija automatska obaveštenja o novim commit-ima (`git push`) i Pull Request-ovima. |

Pristup i status Render aplikacije mogu se proveravati i podešavati na tri nivoa:
1. **Lični GitHub nalog** — gde je aplikacija instalirana i kojim repozitorijumima ima pristup.
2. **GitHub organizacija** — ako se projekat nalazi pod organizacijom umesto na ličnom profilu.
3. **Konkretan repozitorijum** — gde proveravaš da li je aplikacija aktivna za taj projekat, kao i statuse commit-a i deploy-a.

---

## 2. Provera i instalacija Render aplikacije na GitHub nalogu

Da proveriš da li je Render aplikacija već instalirana na tvom GitHub nalogu:

1. U gornjem desnom uglu GitHub-a klikni na svoju profilnu sliku i izaberi **Settings**.
2. U levom meniju, u sekciji *Integrations*, klikni na **Applications**.
3. Otvori karticu **Installed GitHub Apps** i potraži **Render**.

- **Ako se Render nalazi na listi:** Aplikacija je već instalirana. Klikni **Configure** pored nje da vidiš i izmeniš pristup repozitorijumima.
- **Ako Render nije na listi:** Otvori [github.com/apps/render](https://github.com/apps/render) i klikni **Install** (ili pokreni povezivanje iz Render Dashboard-a preko **Account Settings -> GitHub -> Configure GitHub App**).

### Koje dozvole koristi Render GitHub App

Render aplikacija traži minimalan skup dozvola potreban za preuzimanje koda i izveštavanje statusa nazad na GitHub:
- **Čitanje koda i metapodataka** (*Read access to code and metadata*) — da bi Render mogao da klonira repozitorijum i pročita [`render.yaml`](render.yaml) pri svakom deploy-u.
- **Statusi, provere, deploy-evi i Pull Request-ovi** (*Checks, Commit statuses, Deployments, Pull requests*) — za prikaz statusa deploy-a, Blueprint sinhronizacije i eventualnih preview okruženja direktno na GitHub-u.
- **Ugrađeni webhook događaji** — Render automatski prima obaveštenja za `push` i `pull_request` događaje bez potrebe za ručnim webhook-ovima.

> **Napomena:** Render GitHub App ne upisuje niti menja commit-e u tvom repozitorijumu.

---

## 3. Podešavanje i provera pristupa konkretnom repozitorijumu

### Podešavanje na nivou naloga

Na stranici **Settings -> Applications -> Installed GitHub Apps -> Render -> Configure**, u sekciji **Repository access** imaš dve opcije:

- **All repositories** — Render ima pristup svim tvojim postojećim i budućim javnim i privatnim repozitorijumima.
- **Only select repositories** *(preporučeno)* — ručno biraš samo konkretne repozitorijume (npr. `baze_podataka_2_server` ili naziv tvog repozitorijuma). Nakon izbora klikni **Save**.

### Provera na nivou samog repozitorijuma

Ako želiš da direktno iz repozitorijuma proveriš da li Render ima pristup:

1. Otvori svoj repozitorijum na GitHub-u.
2. Idi na tab **Settings** (vidljiv vlasniku i administratorima repozitorijuma).
3. U levom meniju, pod *Integrations*, klikni na **GitHub Apps**.
4. Proveri da li je **Render** na listi instaliranih aplikacija za taj repozitorijum. Klikom na **Configure** možeš direktno prilagoditi pristup.

> **Napomena za `Settings -> Webhooks`:** Render GitHub App koristi ugrađene GitHub App webhook-ove, pa se **neće** pojaviti u sekciji **Settings -> Webhooks** u repozitorijumu. Prazna lista pod *Webhooks* je potpuno očekivana i normalna. Ručni webhook se tamo pojavljuje samo ako neko eksplicitno podesi eksterni Render *Deploy Hook* URL.

---

## 4. Provera rada Render-a direktno iz GitHub repozitorijuma

Kada je Render povezan i aktivan nad repozitorijumom, određene informacije o stanju deploy-a možeš pratiti i bez napuštanja GitHub-a:

- **Commit statusi i provere (Checks):** Pored commit-a u istoriji ili unutar **Pull Request**-a mogu se pojaviti ikonice statusa (`●` u toku, `✓` uspešno, `✗` neuspešno) kada Render prijavljuje provere (npr. Blueprint sinhronizacija ili PR preview provera). Klikom na **Details** otvara se odgovarajući događaj ili log na Render-u.
- **Deployments sekcija:** Na glavnoj stranici repozitorijuma, u desnom bočnom meniju (ili direktno na `https://github.com/<username>/<repo>/deployments`), nalazi se sekcija **Deployments** u kojoj se prikazuje istorija deploy-a kada ih Render kreira za repozitorijum.
- **Grana i Pull Request tok rada:**
  - Proveri da li `git push` šalješ na granu koju Render prati (podrazumevano `main`).
  - Ako radiš preko Pull Request-ova, tek spajanje (**Merge**) u praćenu granu (`main`) pokreće produkcioni Auto-Deploy na Render-u.
  - Za sigurniji rad u timu možeš uključiti zaštitu `main` grane u **Settings -> Rules -> Rulesets** (ili **Branches**) i razvijati izmene na pomoćnim granama (npr. `dev` ili `feature/...`).

---

## 5. Timski rad i GitHub organizacije

Način podešavanja zavisi od toga da li je repozitorijum na ličnom nalogu ili unutar GitHub organizacije:

### Lični repozitorijum sa saradnicima (Collaborators)
- Vlasnik repozitorijuma instalira i konfiguriše Render GitHub App na svom nalogu.
- Svaki saradnik kog vlasnik doda u **Settings -> Collaborators** može da radi `git push` na praćenu granu (npr. `main`), i taj push će automatski pokrenuti deploy na Render-u — saradnici ne moraju pojedinačno da instaliraju Render aplikaciju na svojim ličnim nalozima da bi push radio.

### Repozitorijum u GitHub organizaciji
- Render GitHub App mora biti instaliran na **samoj organizaciji** (u podešavanjima organizacije: **Settings -> Third-party Access -> GitHub Apps**).
- Ako nisi vlasnik (*Owner*) organizacije, klikom na instalaciju ili zahtev za pristup šalješ **Request**, koji administrator (*Org Owner*) mora da odobri.
- Ciljani repozitorijum mora biti dodat u **Repository access** listu Render aplikacije na nivou organizacije.

---

## 6. Privatni repozitorijumi i bezbednost fajlova na GitHub-u

Render na besplatnom (**Free**) planu podržava i **javne (Public)** i **privatne (Private)** GitHub repozitorijume, sve dok Render GitHub App ima dozvolu za taj repozitorijum.

Da bi repozitorijum bio bezbedan na GitHub-u i spreman za Render deploy, vodi računa koji fajlovi smeju u Git:

| Šta ide na GitHub | Šta **NIKADA** ne ide na GitHub |
|---|---|
| [`render.yaml`](render.yaml) (za tajne koristi `sync: false`) | `.env` i `.env.*` fajlovi sa pravim vrednostima |
| [`.env.example`](.env.example) (samo nazivi promenljivih i primeri) | Lozinke, `DATABASE_URL` sa kredencijalima, API ključevi i tokeni |
| [`.gitignore`](.gitignore) (već isključuje `.env`, `node_modules`, `dist`) | Sertifikati i bundle fajlovi (npr. `secure-connect-*.zip`) |
| [`package.json`](package.json), `package-lock.json`, `tsconfig.json`, `src/` | Kompajlirani `dist/` folder ili `node_modules/` |

> **Napomena o GitHub Secret Scanning / Push Protection:** Ako greškom pokušaš da komituješ ključ ili token, GitHub **Push Protection** može blokirati `git push`. Ako tajna ipak dospe u Git istoriju, odmah je poništi i generiši novu kod svog provajdera (baze ili servisa), a zatim ažuriraj novu vrednost u **Environment** podešavanjima na Render-u (pogledaj [`RENDER.md`](RENDER.md)).

---

## 7. Pauziranje, uklanjanje i ponovno povezivanje Render aplikacije

Na stranici **Settings -> Applications -> Installed GitHub Apps -> Render -> Configure** možeš kontrolisati ili prekinuti pristup:

- **Uklanjanje pristupa samo za jedan repozitorijum:** Pod **Repository access -> Only select repositories** ukloni konkretan repozitorijum sa liste i klikni **Save**. Ostali povezani repozitorijumi nastavljaju normalno da rade.
- **Privremeno pauziranje (*Suspend*):** U dnu stranice, u sekciji **Danger zone**, klik na **Suspend** privremeno blokira pristup Render aplikacije tvojim repozitorijumima bez brisanja konfiguracije. Možeš ga kasnije ponovo uključiti klikom na **Unsuspend**.
- **Potpuno uklanjanje (*Uninstall*):** U sekciji **Danger zone**, klik na **Uninstall** potpuno uklanja Render aplikaciju sa naloga i prekida vezu za sve servise povezane sa tim GitHub nalogom.
- **Ponovno povezivanje ili osvežavanje dozvola:** Poseti [github.com/apps/render](https://github.com/apps/render) ili u Render Dashboard-u idi na **Account Settings -> GitHub -> Configure GitHub App** i ponovo dodaj potrebne repozitorijume.

---

## 8. Česti problemi (Troubleshooting iz GitHub perspektive)

| Problem | Uzrok na GitHub strani | Rešenje |
|---|---|---|
| **Repozitorijum se ne vidi na Render-u** | Izabrana je opcija *Only select repositories*, a novi repozitorijum nije štikliran; ili je aplikacija samo u *Authorized GitHub Apps*; ili čeka odobrenje vlasnika organizacije. | Otvori **Installed GitHub Apps -> Render -> Configure** (ili podešavanja organizacije) i dodaj repozitorijum u **Repository access**, zatim klikni **Save**. |
| **`git push` ne pokreće deploy na Render-u** | Push je urađen na drugu granu umesto praćene grane (`main`), Render aplikacija je *Suspended* ili uklonjena iz repozitorijuma, ili je isključen *Auto-Deploy* na Render-u. | Proveri granu na koju šalješ commit-e, proveri **Settings -> GitHub Apps** u repozitorijumu da Render nije pauziran/uklonjen, i proveri *Auto-Deploy* u Render podešavanjima. |
| **Greška `Repository not found` pri kloniranju** | Repozitorijum je preimenovan, prebačen na drugi nalog/organizaciju, obrisan, ili mu je ukinut pristup u Render GitHub App podešavanjima. | Proveri **Repository access** pod **Installed GitHub Apps -> Render -> Configure** i po potrebi ponovo poveži repozitorijum u Render Dashboard-u. |
| **Prazna lista pod `Settings -> Webhooks`** | Normalno ponašanje — GitHub App integracije ne koriste ručne webhook-ove u toj sekciji. | Pristup aplikaciji uvek proveravaj pod **Settings -> GitHub Apps** u repozitorijumu (ne pod *Webhooks*). |
