import Link from "next/link";
import { Placeholder } from "@/components/shared/Placeholder/Placeholder";

export default function HomePage() {
  return (
    <Placeholder title="Financial Platform">
      <nav aria-label="Seções">
        <ul>
          <li>
            <Link href="/login">Entrar</Link>
          </li>
          <li>
            <Link href="/dashboard">Dashboard</Link>
          </li>
          <li>
            <Link href="/settings">Configurações</Link>
          </li>
        </ul>
      </nav>
    </Placeholder>
  );
}
