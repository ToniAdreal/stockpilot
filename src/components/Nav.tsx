"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COLOR } from "@/lib/theme";

const LINKS = [
  { href: "/", label: "Brief" },
  { href: "/watchlist", label: "Watchlist" },
] as const;

/**
 * Top navigation per the brand keyframes: white lockup on the left,
 * section links on the right. The active section is Base Blue with a
 * blue underline bar — blue means selection, nothing else.
 */
export default function Nav() {
  const pathname = usePathname();

  return (
    <header
      style={{
        borderBottom: `1px solid ${COLOR.border}`,
        padding: "0 24px",
        height: 57,
        display: "flex",
        alignItems: "stretch",
        gap: 24,
      }}
    >
      <Link
        href="/"
        style={{ display: "flex", alignItems: "center", flexShrink: 0 }}
        aria-label="StockPilot home"
      >
        <Image
          src="/logo-lockup-left-white.png"
          alt="StockPilot"
          width={4130}
          height={960}
          style={{ height: 30, width: "auto", display: "block" }}
          priority
        />
      </Link>
      <nav
        style={{
          display: "flex",
          gap: 26,
          marginLeft: "auto",
          alignItems: "stretch",
        }}
      >
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              style={{
                display: "flex",
                alignItems: "center",
                color: active ? COLOR.blue : COLOR.secondary,
                textDecoration: "none",
                fontSize: 15,
                fontWeight: active ? 600 : 400,
                borderBottom: active
                  ? `2px solid ${COLOR.blue}`
                  : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
