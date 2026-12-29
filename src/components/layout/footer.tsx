import { Zap } from "lucide-react";
import Link from "next/link";

const links = [
  { label: "Buat CV", href: "/documents/resumes" },
  { label: "Cek CV", href: "/resume-analysis" },
  { label: "Pantau lamaran", href: "/job-tracker" },
  {
    label: "Kode sumber",
    href: "https://github.com/thenotoriousgustav/silamar",
  },
];

export function Footer() {
  return (
    <footer className="bg-secondary border-t">
      <div className="mx-auto flex max-w-312 flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-md"
          >
            <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-lg">
              <Zap className="size-4" aria-hidden="true" />
            </span>
            <span className="ts-title text-xl">SiLamar</span>
          </Link>
          <p className="text-muted-foreground mt-2 text-sm">
            © {new Date().getFullYear()} SiLamar
          </p>
        </div>
        <nav aria-label="Tautan bagian bawah">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground rounded-sm text-sm font-medium hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
