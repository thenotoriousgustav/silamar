"use client";

import { Menu, X, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth/client";

const navLinks = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/#simulator", label: "Simulasi ATS" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { data: session } = useSession();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    setIsMenuOpen(false);
    router.push("/");
  }

  return (
    <header
      className="bg-background sticky top-0 z-40 border-b"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          setIsMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto max-w-312 px-4 sm:px-6"
      >
        <div className="grid h-[4.5rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 md:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="flex w-fit items-center gap-1.5 rounded-md sm:gap-2.5 md:col-start-2 md:row-start-1"
          >
            <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-lg">
              <Zap className="size-4" aria-hidden="true" />
            </span>
            <span className="ts-title text-xl sm:text-2xl">SiLamar</span>
          </Link>

          <ul className="hidden items-center gap-5 md:col-start-1 md:row-start-1 md:flex lg:gap-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground rounded-sm text-sm font-medium lg:text-base"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <div className="hidden md:block">
              {session ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="px-3 text-sm"
                  onClick={handleSignOut}
                >
                  Keluar
                </Button>
              ) : (
                <Button asChild variant="ghost" className="px-3 text-sm">
                  <Link href="/login">Masuk</Link>
                </Button>
              )}
            </div>
            <Button asChild className="ts-button h-10 px-3 text-sm sm:px-4">
              <Link href={session ? "/dashboard" : "/register"}>
                {session ? "Dashboard" : "Daftar"}
              </Link>
            </Button>
            <Button
              ref={menuButton}
              type="button"
              size="icon"
              variant="ghost"
              className="size-10 md:hidden"
              aria-expanded={isMenuOpen}
              aria-controls="marketing-mobile-menu"
              aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X aria-hidden="true" />
              ) : (
                <Menu aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        <div
          id="marketing-mobile-menu"
          hidden={!isMenuOpen}
          className="border-t pt-2 pb-3 md:hidden"
        >
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:bg-secondary block rounded-lg px-3 py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {session ? (
            <button
              type="button"
              className="hover:bg-secondary w-full rounded-lg px-3 py-2 text-left"
              onClick={handleSignOut}
            >
              Keluar
            </button>
          ) : (
            <Link
              href="/login"
              className="hover:bg-secondary block rounded-lg px-3 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Masuk
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
