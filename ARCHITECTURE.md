# CityFix: Arkitektura

Dokument i gjallë. Përditësohet sa herë që arkitektura ndryshon.

## 1. Përmbledhje e sistemit

```
 BROWSER                           SERVER (Next.js në Node.js)              DATABAZA
 ┌──────────────────────┐         ┌───────────────────────────────┐      ┌──────────────┐
 │ Faqe, formularë,     │ ──────▶ │ 1. Kush është? (sesioni)      │      │ PostgreSQL   │
 │ harta Leaflet        │         │ 2. Çfarë lejohet? (roli)      │ ───▶ │ + PostGIS    │
 │ (React)              │ ◀────── │ 3. Validimi i të dhënave      │ ◀─── │              │
 └──────────────────────┘         │ 4. Logjika e biznesit + SQL   │      └──────────────┘
                                  └───────────────────────────────┘
```

Browser-i **nuk** lidhet kurrë drejtpërdrejt me databazën. Vetëm serveri e di
fjalëkalimin e databazës dhe vetëm serveri vendos kush çfarë mund të bëjë.

## 2. Shtresat e aplikacionit

| Shtresa | Përgjegjësia |
|---|---|
| UI | Faqet dhe komponentet (`app/`) |
| Logjika e biznesit | Rregullat (kush mund të ndryshojë statusin, etj.) |
| Qasja në të dhëna | Pyetjet SQL |
| Databaza | Tabelat, kufizimet, indekset (PostgreSQL + PostGIS) |

## 3. Roli i përdoruesve

Qytetar, Staf përgjegjës, Administrator.

## 4. Rrjedhat (do të plotësohen gjatë zhvillimit)

- Autentikimi: _Faza 2_
- Autorizimi: _Faza 3_
- Cikli i jetës së raportit: _Faza 10_
- Njoftimet: _Faza 12_
- Raportet e ngjashme (PostGIS): _Faza 11_
- Chat-i: _Faza 13_

## 5. Vendime teknike

| Vendimi | Arsyeja |
|---|---|
| Next.js 16 me App Router | Frontend dhe backend në një projekt. Teknologji e miratuar nga profesori. |
| TypeScript me `strict` | Gabimet e llojeve zbulohen para ekzekutimit. |
| Pa Tailwind CSS | Teknologji shtesë e pamiratuar. Profesori kërkoi thjeshtësi. Përdoret CSS e zakonshme. |
| `cacheComponents` çaktivizuar | Modeli klasik është më i thjeshtë për faqe që varen nga databaza dhe nga sesioni. |
| PostgreSQL 18 i instaluar lokalisht (pa Docker) | Më pak koncepte të reja. pgAdmin përfshihet për inspektim. |
| Aplikacioni lidhet me një përdorues të kufizuar, jo me `postgres` | Parimi i privilegjit minimal. |
| Kodi në anglisht, UI dhe dokumentet në shqip | Standard në industri. Platforma është për komunat e Kosovës. |
| Pa kuptim komune në model (Opsioni A) | Mban sistemin brenda objektivave të miratuara. Mund të shtohet më vonë. |
