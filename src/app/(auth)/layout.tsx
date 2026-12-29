import { Zap } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] px-4 sm:px-8">
      <header className="mx-auto w-full max-w-300 py-4">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-md">
          <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-lg">
            <Zap className="size-4" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight">SiLamar</span>
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-col justify-center py-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
