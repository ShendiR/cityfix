# CityFix

Platformë web për raportimin, menaxhimin dhe komunikimin rreth problemeve urbane.
Punim diplome (Bachelor, Shkenca Kompjuterike).

Qytetarët raportojnë probleme (gropa, mbeturina, ndriçim i prishur) me foto, kategori
dhe lokacion në hartë. Stafi përgjegjës dhe administratori i shqyrtojnë dhe i zgjidhin.

## Teknologjitë

- Next.js (App Router) + React
- TypeScript
- PostgreSQL + PostGIS
- Leaflet (harta)

## Dokumentet

- [ARCHITECTURE.md](ARCHITECTURE.md): arkitektura e sistemit dhe vendimet teknike
- [LEARNING.md](LEARNING.md): ditari i mësimit dhe i vendimeve
- [docs/screenshots/CHECKLIST.md](docs/screenshots/CHECKLIST.md): screenshot-et e kërkuara nga profesori

## Nisja lokale

Kërkon Node.js dhe PostgreSQL 18 me PostGIS.

```bash
npm install
npm run dev
```

Hape http://localhost:3000. Konfigurimi i databazës shtohet gjatë Fazës 1.
