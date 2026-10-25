import Link from "next/link";

export default function NoAccessPage() {
  return (
    <main>
      <h1>Nuk keni qasje</h1>
      <p>Nuk keni të drejtë të shihni këtë faqe.</p>
      <Link href="/">Kthehu te faqja kryesore</Link>
    </main>
  );
}
