import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Pengaturan",
  description: "Lihat profil dan status akun SiLamar",
};

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Pengaturan</h1>

      <section
        aria-labelledby="profile-title"
        className="bg-card rounded-2xl border p-5 sm:p-6"
      >
        <h2 id="profile-title" className="text-lg font-semibold">
          Profil
        </h2>
        <div className="mt-4 flex items-start gap-4">
          <Avatar className="size-12 shrink-0">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-secondary text-primary">
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <dl className="min-w-0 space-y-3">
            <div>
              <dt className="text-muted-foreground text-sm">Nama lengkap</dt>
              <dd className="font-medium break-words">{user.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">Email</dt>
              <dd className="font-medium break-all">{user.email}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        aria-labelledby="access-title"
        className="bg-secondary rounded-2xl p-5 sm:p-6"
      >
        <h2 id="access-title" className="text-lg font-semibold">
          Akses akun
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Kamu bisa menggunakan fitur SiLamar secara gratis tanpa membeli
          kredit.
        </p>
      </section>
    </div>
  );
}
