import Link from "next/link";

import { GoogleSignInButton, LoginFormComponent } from "@/features/auth";

export function LoginPageClient() {
  return (
    <>
      <div className="bg-card rounded-3xl border p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Masuk ke SiLamar
        </h1>
        <p className="text-muted-foreground mt-2 mb-6 text-sm">
          Buka kembali CV dan daftar lamaranmu.
        </p>
        <GoogleSignInButton label="Masuk dengan Google" />
        <p className="text-muted-foreground my-4 text-center text-sm">
          atau masuk dengan email
        </p>
        <LoginFormComponent />
      </div>
      <p className="text-muted-foreground mt-5 text-center text-sm">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="text-primary font-semibold underline-offset-4 hover:underline"
        >
          Daftar gratis
        </Link>
      </p>
    </>
  );
}
