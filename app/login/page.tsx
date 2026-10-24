import Link from "next/link";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <main>
      <h1>Kyçu</h1>
      <LoginForm />
      <p>
        Nuk keni llogari? <Link href="/register">Regjistrohuni</Link>
      </p>
    </main>
  );
}
