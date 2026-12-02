# CityFix

Platformë web për raportimin, menaxhimin dhe komunikimin rreth problemeve urbane.
Punim diplome (Bachelor, Shkenca Kompjuterike).

Qytetarët raportojnë probleme (gropa, mbeturina, ndriçim i prishur, semafor me defekt) me foto,
kategori dhe vendndodhje në hartë. Administratori i shqyrton dhe ia cakton stafit përgjegjës,
stafi e trajton dhe e ndryshon statusin, dhe qytetari ndjek zgjidhjen me njoftime dhe chat.

## Çfarë ofron

**Raportimi nga qytetarët**
- Regjistrim dhe kyçje
- Forma e raportit: kategori, përshkrim, foto, vendndodhje në hartë (klikim, kërkim ose GPS)
- Sugjerim i raporteve të ngjashme gjatë krijimit (kategori e njëjtë, brenda 200 m, me PostGIS)
- Raportet e mia dhe faqja e detajeve me historikun e trajtimit
- Harta publike me filtra sipas kategorisë dhe statusit

**Menaxhimi nga stafi dhe administratori**
- Admini: lista e raporteve, shqyrtimi, caktimi te stafi
- Stafi: raportet e caktuara dhe ndryshimi i statusit (vetëm kalime të lejuara)
- Statistikat dhe menaxhimi i përdoruesve dhe i roleve

**Komunikimi**
- Njoftime brenda platformës kur ndryshon statusi ose caktohet një raport
- Chat i lidhur me një raport midis qytetarit dhe stafit të caktuar

## Teknologjitë

Next.js 16 (App Router) · React · TypeScript · PostgreSQL 18 me PostGIS · Leaflet (OpenStreetMap)

## Struktura e projektit

```
app/    faqet dhe veprimet e serverit (folderi vendos adresën)
lib/    logjika e biznesit dhe pyetjet SQL (vetëm server)
db/     skedarët SQL që krijojnë tabelat (001 deri 006) dhe të dhënat e demonstrimit
docs/   dokumentet dhe screenshot-et
uploads/ fotot e ngarkuara (jashtë Git)
```

Arkitektura e shtresëzuar: **prezantimi** (`app/**/page.tsx`, formularët) → **logjika**
(`actions.ts`, `lib/auth.ts`, `lib/details.ts`, ...) → **qasja në të dhëna** (SQL te `lib/`) → **databaza**.
Shih [ARCHITECTURE.md](ARCHITECTURE.md).

## Nisja lokale

Kërkon Node.js 20 ose më të ri dhe PostgreSQL 18 me PostGIS.

**1. Databaza** (si përdorues `postgres`):

```sql
CREATE DATABASE cityfix;
-- lidhu te databaza cityfix, pastaj:
CREATE EXTENSION postgis;
CREATE ROLE cityfix_app LOGIN PASSWORD 'zgjidh-nje-fjalekalim';
```

**2. Tabelat:** ekzekuto skedarët `db/001_*.sql` deri `db/006_*.sql` sipas rendit, te databaza `cityfix`.

**3. Të drejtat e aplikacionit** (parimi i të drejtave minimale):

```sql
GRANT SELECT, INSERT, UPDATE ON users, reports, notifications TO cityfix_app;
GRANT SELECT ON categories TO cityfix_app;
GRANT SELECT, INSERT ON report_history, messages TO cityfix_app;
GRANT SELECT, INSERT, DELETE ON sessions TO cityfix_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO cityfix_app;
```

**4. Konfigurimi:** krijo skedarin `.env` në rrënjë (nuk ngarkohet në Git):

```
DATABASE_URL=postgres://cityfix_app:zgjidh-nje-fjalekalim@127.0.0.1:5432/cityfix
```

**5. Nisja:**

```bash
npm install
npm run dev
```

Hape http://localhost:3000.

**6. Të dhëna demonstrimi (opsionale):** ekzekuto `db/seed_demo.sql` si përdorues `postgres` te databaza `cityfix`.
Kujdes: **fshin** përdoruesit dhe raportet ekzistuese. Llogaritë dhe fjalëkalimi i demonstrimit janë te komentet në fillim të skedarit.
Pa të dhëna demonstrimi, regjistro një llogari te `/register` dhe ngrije rolin në `admin` me:
`UPDATE users SET role = 'admin' WHERE email = 'emaili-yt';`

## Siguria

Fjalëkalimet ruhen me `scrypt` dhe kripë; sesionet janë në server (te browser-i vetëm një token i rastësishëm në cookie
`httpOnly`); çdo faqe dhe veprim kontrollon rolin dhe pronësinë e të dhënave; pyetjet SQL përdorin parametra;
ndryshimet që prekin disa tabela janë transaksione; fotot kontrollohen nga bajtët dhe ruhen me emër të rastësishëm;
antet e sigurisë janë të vendosura te `next.config.ts`.

## Testimi

`next build`, ESLint dhe TypeScript pa gabime; 117 kontrolle aksesi (çdo adresë me çdo rol, përfshirë kontrollet e privatësisë);
provë e veprimeve kryesore në browser. Detajet te [ARCHITECTURE.md](ARCHITECTURE.md).

## Screenshot-et

Te [docs/screenshots](docs/screenshots) (lista te [CHECKLIST.md](docs/screenshots/CHECKLIST.md)).

## Kufizime

Chat-i dhe njoftimet përdorin polling (rifreskim çdo disa sekonda), jo kohë reale e vërtetë (WebSockets). Nuk ka kufizim përpjekjesh
kyçjeje, verifikim emaili, rivendosje fjalëkalimi, as teste automatike brenda projektit.
