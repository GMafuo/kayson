"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/data/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="k-header">
      <nav aria-label="Navigation principale">
        <ul>
          {!isHome && (
            <li>
              <Link href="/" className="k-logo" aria-label="Kayson, retour à l'accueil">Kayson</Link>
            </li>
          )}
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
