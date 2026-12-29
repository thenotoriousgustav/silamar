import Link from "next/link";

import { GoogleSignInButton, RegisterFormComponent } from "@/features/auth";

export function RegisterPageClient() {
  return (
    <>
      <div className="bg-card rounded-3xl border p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Buat akun SiLamar
        </h1>
        <p className="text-muted-foreground mt-2 mb-6 text-sm">
          Buat CV dan simpan lamaranmu secara gratis.
        </p>
        <GoogleSignInButton label="Daftar dengan Google" />
        <p className="text-muted-foreground my-4 text-center text-sm">
          atau daftar dengan email
        </p>
        <RegisterFormComponent />
      </div>
      <p className="text-muted-foreground mt-5 text-center text-sm">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="text-primary font-semibold underline-offset-4 hover:underline"
        >
          Masuk
        </Link>
      </p>
    </>
  );
}
