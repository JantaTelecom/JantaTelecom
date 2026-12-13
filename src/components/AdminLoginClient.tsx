"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { Button, Field } from "@/components/AdminUi";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      router.replace("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--admin-bg)] px-4 py-10 text-[var(--admin-ink)]">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-white p-1 ring-1 ring-[var(--admin-line)]">
            <Image src="/Dynamic Green JT Swoosh Logo-Photoroom.png" alt="Janta Telecom logo" width={32} height={32} priority className="h-full w-full object-contain" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">Janta Telecom</p>
            <p className="text-xs text-[var(--admin-muted)]">Admin console</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--admin-line)] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Use your authorised administrator account to continue.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Email address">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@yourdomain.in"
                  className="h-10 w-full rounded-lg border border-[var(--admin-line-strong)] bg-white pl-9 pr-3 text-sm text-[var(--admin-ink)] outline-none transition placeholder:text-slate-400 focus:border-[var(--admin-accent)] focus:ring-2 focus:ring-[#dcf3e6]"
                />
              </div>
            </Field>

            <Field label="Password">
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--admin-line-strong)] bg-white pl-9 pr-10 text-sm text-[var(--admin-ink)] outline-none transition placeholder:text-slate-400 focus:border-[var(--admin-accent)] focus:ring-2 focus:ring-[#dcf3e6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </Field>

            {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p> : null}

            <Button type="submit" variant="primary" disabled={submitting} className="w-full">
              {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? "Signing in…" : "Sign in to admin"}
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-[var(--admin-muted)]">
          Protected area for Janta Telecom staff. <Link href="/" className="font-medium text-[var(--admin-accent)] hover:underline">Back to website</Link>
        </p>
      </div>
    </main>
  );
}
