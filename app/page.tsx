import Link from "next/link";
import { getPublicOverview } from "@/lib/overview";
import { getCurrentUser } from "@/lib/session";

const steps = [
  {
    title: "Raporto",
    text: "Zgjidh kategorinë, shkruaj çfarë ndodh, vendose problemin në hartë dhe shtoji një foto.",
  },
  {
    title: "Shqyrtohet",
    text: "Administratori e pranon raportin dhe ia cakton një stafi përgjegjës të komunës.",
  },
  {
    title: "Ndiq zgjidhjen",
    text: "Merr njoftim kur ndryshon statusi dhe flit me stafin te vetë raporti.",
  },
];

const features = [
  {
    title: "Harta publike",
    text: "Të gjitha problemet në një hartë, me filtra sipas kategorisë dhe statusit.",
  },
  {
    title: "Foto dhe vendndodhje",
    text: "Vendndodhje e saktë në hartë ose me GPS, dhe foto që e tregon problemin.",
  },
  {
    title: "Raporte të ngjashme",
    text: "Sistemi të tregon nëse dikush ka raportuar tashmë të njëjtin problem aty pranë.",
  },
  {
    title: "Njoftime",
    text: "Çdo ndryshim statusi të vjen si njoftim brenda platformës.",
  },
  {
    title: "Biseda me stafin",
    text: "Çdo raport ka bisedën e vet midis qytetarit dhe stafit të caktuar.",
  },
  {
    title: "Statistika",
    text: "Administratori ndjek sa raporte ka, sa zgjidhen dhe sa shpejt.",
  },
];

export default async function Home() {
  const [user, overview] = await Promise.all([
    getCurrentUser(),
    getPublicOverview(),
  ]);

  return (
    <main className="landing">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Platformë për qytetin</p>
            <h1>Raportoni problemet e qytetit. Ndiqni zgjidhjen.</h1>
            <p className="hero-lead">
              CityFix i lidh qytetarët me komunën: një gropë, mbeturina ose
              ndriçim i prishur raportohet në pak çaste, dhe statusi i tij
              shihet hap pas hapi.
            </p>

            <div className="hero-actions">
              {!user && (
                <>
                  <Link href="/register" className="button light">
                    Regjistrohu
                  </Link>
                  <Link href="/login" className="button outline-light">
                    Kyçu
                  </Link>
                </>
              )}
              {user?.role === "citizen" && (
                <>
                  <Link href="/reports/new" className="button light">
                    Raporto një problem
                  </Link>
                  <Link href="/reports" className="button outline-light">
                    Raportet e mia
                  </Link>
                </>
              )}
              {user?.role === "staff" && (
                <Link href="/staff" className="button light">
                  Raportet e caktuara
                </Link>
              )}
              {user?.role === "admin" && (
                <>
                  <Link href="/admin" className="button light">
                    Paneli i administratorit
                  </Link>
                  <Link href="/admin/stats" className="button outline-light">
                    Statistikat
                  </Link>
                </>
              )}
              <Link href="/map" className="button outline-light">
                Shiko hartën
              </Link>
            </div>
          </div>

          <aside
            className="sample"
            aria-label="Shembull i ndjekjes së një raporti"
          >
            <p className="sample-label">Shembull</p>
            <p className="sample-title">Gropë e madhe në rrugë</p>
            <p className="sample-meta">Gropa në rrugë · Prishtinë</p>
            <ol className="progress">
              <li className="done">E dorëzuar</li>
              <li className="done">E caktuar</li>
              <li className="done">E pranuar</li>
              <li className="current">Në proces</li>
              <li>E zgjidhur</li>
            </ol>
            <p className="sample-note">
              Njoftim: statusi ndryshoi në &quot;Në proces&quot;.
            </p>
          </aside>
        </div>
      </section>

      <section className="container metrics" aria-label="Numra të përgjithshëm">
        <div className="metric">
          <strong>{overview.total}</strong>
          <span>Probleme të raportuara</span>
        </div>
        <div className="metric">
          <strong>{overview.inProgress}</strong>
          <span>Në trajtim tani</span>
        </div>
        <div className="metric">
          <strong>{overview.resolved}</strong>
          <span>Të zgjidhura</span>
        </div>
      </section>

      <section className="container block">
        <h2>Si funksionon</h2>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="step-no">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container block">
        <h2>Çfarë ofron</h2>
        <div className="features">
          {features.map((f) => (
            <article key={f.title} className="feature">
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {!user && (
        <section className="cta-band">
          <div className="container cta-inner">
            <h2>Të ndihmojmë ta përmirësojmë qytetin bashkë</h2>
            <Link href="/register" className="button light">
              Krijo llogari
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
