"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";

import { type RegisterForm, registerSchema } from "../schemas";

export function RegisterFormComponent() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    await authClient.signUp.email(
      {
        email: data.email,
        password: data.password,
        name: data.name,
        callbackURL: "/dashboard",
      },
      {
        onError: (ctx) => {
          toast.error(ctx.error.message || "Gagal membuat akun");
          setIsLoading(false);
        },
        onSuccess: () => {
          toast.success("Akun berhasil dibuat.");
          router.push("/dashboard");
          router.refresh();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label
          htmlFor="input-name"
          className="mb-1.5 block text-sm font-medium"
        >
          Nama lengkap
        </label>
        <Input
          {...register("name")}
          id="input-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "input-name-error" : undefined}
          type="text"
          placeholder="Budi Santoso"
          className="bg-background h-11 px-3 text-sm md:text-sm"
        />
        {errors.name && (
          <p id="input-name-error" className="text-destructive mt-1 text-sm">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="input-email"
          className="mb-1.5 block text-sm font-medium"
        >
          Email
        </label>
        <Input
          {...register("email")}
          id="input-email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "input-email-error" : undefined}
          type="email"
          placeholder="kamu@email.com"
          className="bg-background h-11 px-3 text-sm md:text-sm"
        />
        {errors.email && (
          <p id="input-email-error" className="text-destructive mt-1 text-sm">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="input-password"
          className="mb-1.5 block text-sm font-medium"
        >
          Kata sandi
        </label>
        <div className="relative">
          <Input
            {...register("password")}
            id="input-password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password
                ? "input-password-help input-password-error"
                : "input-password-help"
            }
            type={showPassword ? "text" : "password"}
            className="bg-background h-11 px-3 pr-12 text-sm md:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            aria-controls="input-password"
            className="text-muted-foreground hover:bg-muted hover:text-foreground absolute inset-y-1 right-1 grid w-9 place-items-center rounded-md"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Eye aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
        <p
          id="input-password-help"
          className="text-muted-foreground mt-1 text-sm"
        >
          Minimal 8 karakter, dengan huruf kapital dan angka.
        </p>
        {errors.password && (
          <p
            id="input-password-error"
            className="text-destructive mt-1 text-sm"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        id="btn-submit-register"
        disabled={isLoading}
        className="h-11 w-full text-sm font-semibold"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Daftar...
          </>
        ) : (
          "Daftar"
        )}
      </Button>
    </form>
  );
}
