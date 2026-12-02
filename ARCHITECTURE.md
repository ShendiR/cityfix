# CityFix: Arkitektura

**CityFix është një aplikacion web monolit me arkitekturë të shtresëzuar, klient-server, me renderim në server (Next.js),
kontroll qasjeje sipas roleve (RBAC) dhe autentikim me sesione në server.**

## 1. Përmbledhje

```
 BROWSER                           SERVER (Next.js në Node.js)              DATABAZA
 ┌──────────────────────┐         ┌───────────────────────────────┐      ┌──────────────┐
 │ Faqe, formularë,     │ ──────▶ │ 1. Kush është? (sesioni)      │      │ PostgreSQL   │
 │ harta Leaflet, chat  │         │ 2. Çfarë lejohet? (roli)      │ ───▶ │ + PostGIS    │
 │ (React)              │ ◀────── │ 3. Validimi i të dhënave      │ ◀─── │              │
 └──────────────────────┘         │ 4. Logjika e biznesit + SQL   │      └──────────────┘
                                  └───────────────────────────────┘
```

Browser-i **nuk** lidhet kurrë me databazën. Vetëm serveri e di fjalëkalimin e databazës dhe vendos kush çfarë mund të bëjë.
Çdo gjë që vjen nga browser-i konsiderohet e pabesueshme dhe kontrollohet sërish te serveri.

## 2. Katër shtresat

| Shtresa | Përgjegjësia | Skedarët |
|---|---|---|
| **1. Prezantimi** | Çfarë sheh përdoruesi | `app/**/page.tsx` (server), `*Form.tsx`, `Chat.tsx`, `MapView.tsx`, `LocationPicker.tsx` (browser), `Nav.tsx`, `layout.tsx` |
| **2. Logjika** | Kush mund të bëjë çfarë, rregullat | `app/**/actions.ts`, `lib/auth.ts`, `lib/details.ts`, `lib/assignments.ts`, `lib/users.ts`, `lib/messages.ts`, `lib/validation.ts`, `lib/password.ts`, `lib/uploads.ts` |
| **3. Qasja në të dhëna** | SQL i qendërzuar (asnjë faqe nuk shkruan SQL) | `lib/reports.ts`, `lib/admin.ts`, `lib/categories.ts`, `lib/similar.ts`, `lib/notifications.ts`, `lib/stats.ts`, `lib/session.ts`, `lib/db.ts` |
| **4. Databaza** | Tabelat, kufizimet, indekset | PostgreSQL + PostGIS, `db/001..006_*.sql`; folderi `uploads/` për fotot |

Thirrjet shkojnë vetëm poshtë. Shtresat 2 dhe 3 ndodhen te e njëjta folder `lib/` dhe disa skedarë kombinojnë rregullat me SQL;
për këtë madhësi është e pranueshme, në një sistem më të madh do të ndaheshin më formalisht.

## 3. Modeli i të dhënave

| Tabela | Përmbajtja |
|---|---|
| `users` | përdoruesit, `password_hash`, roli (`citizen`, `staff`, `admin`) |
| `categories` | 5 kategoritë |
| `reports` | raportet; `location GEOGRAPHY(Point, 4326)` me indeks GiST; statusi; `assigned_to` |
| `report_history` | çdo ngjarje (krijim, ndryshim statusi, caktim) me autorin, kohën dhe shënimin |
| `sessions` | hash-i i token-it, `user_id`, skadimi |
| `notifications` | njoftimet për përdoruesit |
| `messages` | mesazhet e bisedës së raportit |

## 4. Rolet dhe autorizimi

- **Qytetar:** krijon raporte, sheh të vetat, bisedon me stafin e caktuar.
- **Staf përgjegjës:** sheh vetëm raportet e caktuara, ndryshon statusin, bisedon.
- **Administrator:** sheh gjithçka, cakton, menaxhon përdoruesit dhe rolet, sheh statistikat.

Dy shtresa autorizimi: **roli** (`requireRole`) dhe **pronësia e të dhënave** (`canViewReport`: admini, pronari, ose stafi i caktuar).
Për raport që nuk ekziston ose nuk të takon kthehet i njëjti **404** (nuk zbulohet ekzistenca).

## 5. Rrjedhat kryesore

**Autentikimi.** Kyçja verifikon fjalëkalimin (`scrypt` me kripë, `timingSafeEqual`), krijon token të rastësishëm 32 bajtë, ruan hash-in e tij
te `sessions` dhe dërgon token-in si cookie `httpOnly`, `sameSite=lax`, 7 ditë. Çdo kërkesë: cookie → hash → `sessions JOIN users` → përdoruesi
**dhe roli nga databaza** (ndryshimi i rolit vlen menjëherë).

**Cikli i jetës së raportit.** `submitted → accepted → in_progress → resolved`, ose refuzim me shënim të detyrueshëm. Kalimet e lejuara janë te `TRANSITIONS`
(`lib/details.ts`). Çdo ndryshim shkruan historikun dhe njoftimin **në të njëjtin transaksion**, me `SELECT ... FOR UPDATE` që dy ndryshime njëkohësisht të mos prishin gjendjen.

**Raportet e ngjashme.** `findSimilarReports`: kategoria e njëjtë, jo e refuzuar, brenda 200 m (`ST_DWithin`), më e afërta e para. Pa emra ose email. Është këshillim: nuk e bllokon dërgimin.

**Njoftimet.** Shkruhen nga `changeStatus` dhe `assignReport` brenda transaksionit; `notifyOnce` shmang mbushjen kur shkëmbehen shumë mesazhe; numri i palexuarave del te `Nav`.

**Chat-i.** I lidhur me raportin. Merr pjesë raportuesi, stafi i caktuar dhe admini. Hapet kur ka staf të caktuar dhe mbyllet kur raporti zgjidhet ose refuzohet.
`sendMessage` është transaksion me `FOR UPDATE`. Faqja pyet `/api/reports/[id]/messages` çdo 4 sekonda (polling).

**Statistikat.** `getStats` ekzekuton pesë pyetje njëkohësisht me `Promise.all` (sipas statusit, kategorisë, muajit, ngarkesa e stafit, koha mesatare e zgjidhjes).

## 6. Siguria

| Rreziku | Mbrojtja |
|---|---|
| Fjalëkalime të vjedhura | `scrypt` me kripë |
| Sesion i vjedhur | token i rastësishëm; te databaza vetëm hash-i; cookie `httpOnly` |
| SQL injection | parametra `$1, $2` kudo |
| XSS | React e shfaq tekstin si tekst; cookie `httpOnly` |
| Qasje pa të drejtë (IDOR) | `requireRole`, `canViewReport`, 404 |
| Foto e rreme | kontroll bajtësh, madhësi, emër UUID |
| Të dhëna të rreme nga browser-i | validim te serveri (forma është vetëm komoditet) |
| Të dhëna gjysmë të ruajtura | transaksione |
| Antet | `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` |
| Të drejta të tepërta te databaza | përdorues i aplikacionit me `GRANT` minimale |

## 7. Testimi

`next build`, ESLint, TypeScript; matrica e aksesit me **117 kontrolle** (vizitor, cookie e rreme, sesion i skaduar, qytetar-pronar, qytetar tjetër,
staf i caktuar, staf tjetër, admin: çdo adresë dhe API, përfshirë kontrollet që asnjë faqe publike nuk zbulon emra ose emaile); provë në browser e regjistrimit, kyçjes,
ndryshimit të statusit, chat-it dhe harta.

## 8. Vendime teknike

| Vendimi | Arsyeja |
|---|---|
| Next.js 16 (App Router) | Frontend dhe backend në një projekt |
| TypeScript `strict` | Gabimet e llojeve zbulohen para ekzekutimit |
| CSS e zakonshme, pa Tailwind | Pa teknologji shtesë të pamiratuara |
| PostgreSQL + PostGIS | Të dhëna relacionale dhe distanca në metra |
| Aplikacioni me përdorues të kufizuar, jo `postgres` | Parimi i të drejtave minimale |
| Polling për chat dhe njoftime | E thjeshtë dhe e besueshme; WebSockets do ishin tepër për këtë shkallë |
| Sesione në server, jo JWT | Ndryshimi i rolit dhe dalja vlejnë menjëherë |
| Kodi në anglisht, UI në shqip | Standard në industri; platforma është për Kosovën |

## 9. Kufizime dhe përmirësime

Polling në vend të kohës reale (WebSockets); nuk ka kufizim përpjekjesh kyçjeje, verifikim emaili, rivendosje fjalëkalimi, CAPTCHA, CSP;
pa teste automatike brenda projektit (Playwright ose Vitest); fotot te disku lokal (do t'i shkonin një shërbimi si S3); pa paginim te disa lista.
