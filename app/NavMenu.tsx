"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "./logout/actions";
import "./nav.css";

export type NavLink = { href: string; label: string; cta?: boolean };

type NavMenuProps = {
  links: NavLink[];
  user: { name: string; roleLabel: string } | null;
  unread: number;
};

function isActive(href: string, pathname: string): boolean {
  if (pathname === href) {
    return true;
  }
  if (href === "/reports") {
    return /^\/reports\/\d+$/.test(pathname);
  }
  if (href === "/admin") {
    return false;
  }
  return pathname.startsWith(`${href}/`);
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export default function NavMenu({ links, user, unread }: NavMenuProps) {
  const pathname = usePathname();

  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const [accountOpenOn, setAccountOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;
  const accountOpen = accountOpenOn === pathname;

  return (
    <header className="nv">
      <div className="nv-inner">
        <Link href="/" className="nv-brand">
          <span className="nv-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path
                fill="currentColor"
                d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
              />
            </svg>
          </span>
          CityFix
        </Link>

        <nav
          id="nv-links"
          className={menuOpen ? "nv-links open" : "nv-links"}
          aria-label="Menyja kryesore"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={[
                "nv-link",
                link.cta ? "cta" : "",
                isActive(link.href, pathname) ? "active" : "",
              ].join(" ")}
              aria-current={isActive(link.href, pathname) ? "page" : undefined}
              onClick={() => setMenuOpenOn(null)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nv-right">
          {user ? (
            <>
              <Link
                href="/notifications"
                className={
                  pathname === "/notifications" ? "nv-icon active" : "nv-icon"
                }
                aria-label={
                  unread > 0 ? `Njoftime (${unread} të palexuara)` : "Njoftime"
                }
                title="Njoftime"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  aria-hidden="true"
                >
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 10a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10Zm4 10a2 2 0 0 0 4 0"
                  />
                </svg>
                {unread > 0 && <span className="nv-badge">{unread}</span>}
              </Link>

              <div className="nv-account">
                <button
                  type="button"
                  className="nv-account-button"
                  aria-expanded={accountOpen}
                  onClick={() =>
                    setAccountOpenOn(accountOpen ? null : pathname)
                  }
                >
                  <span className="nv-avatar" aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span className="nv-who">
                    <strong>{user.name}</strong>
                    <small>{user.roleLabel}</small>
                  </span>
                </button>
                {accountOpen && (
                  <div className="nv-dropdown">
                    <p>
                      <strong>{user.name}</strong>
                      <small>{user.roleLabel}</small>
                    </p>
                    <form action={logout}>
                      <button type="submit" className="nv-logout">
                        Dil
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nv-link">
                Kyçu
              </Link>
              <Link href="/register" className="nv-link cta">
                Regjistrohu
              </Link>
            </>
          )}

          <button
            type="button"
            className="nv-burger"
            aria-label="Hap menynë"
            aria-expanded={menuOpen}
            aria-controls="nv-links"
            onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
