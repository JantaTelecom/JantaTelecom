"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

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
    <main className="flex min-h-screen items-center justify-center bg-[var(--jt-surface)] px-4 py-10 text-[var(--jt-ink)]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[var(--jt-line)] bg-white shadow-[0_24px_70px_rgba(8,76,39,0.12)] lg:grid-cols-[1fr_0.82fr]">
        <div className="hidden bg-[var(--jt-green-dark)] p-10 text-white lg:block">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white p-1.5">
              <Image src="/Dynamic Green JT Swoosh Logo-Photoroom.png" alt="Janta Telecom logo" width={44} height={44} priority className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="text-sm font-black tracking-[0.18em]">JANTA TELECOM</div>
              <div className="mt-1 text-xs text-emerald-100">Documentation service centre</div>
            </div>
          </div>
          <div className="mt-28 max-w-md">
            <p className="text-sm font-bold text-emerald-200">Private operations area</p>
            <h1 className="mt-3 text-4xl font-black leading-tight">Keep every application moving with clarity.</h1>
            <p className="mt-5 text-sm leading-7 text-emerald-50/80">
              Manage services, customer applications, documents and public website content from one secure workspace.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mx-auto max-w-md">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 p-1.5">
              <Image src="/Dynamic Green JT Swoosh Logo-Photoroom.png" alt="Janta Telecom logo" width={44} height={44} priority className="h-full w-full object-contain" />
            </div>
            <p className="mt-8 text-sm font-bold text-[var(--jt-green)]">Janta Telecom management</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Admin sign in</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--jt-muted)]">Use your authorised administrator account to continue.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block text-sm font-bold">
                Email address
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@yourdomain.in"
                  className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--jt-line)] px-4 text-sm outline-none transition focus:border-[var(--jt-green)] focus:ring-4 focus:ring-emerald-100"
                />
              </label>
              <label className="block text-sm font-bold">
                Password
                <span className="relative mt-2 block">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="min-h-12 w-full rounded-2xl border border-[var(--jt-line)] pl-11 pr-12 text-sm outline-none transition focus:border-[var(--jt-green)] focus:ring-4 focus:ring-emerald-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-[var(--jt-green)] focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </span>
              </label>
              {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
              <button type="submit" disabled={submitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white transition hover:bg-[var(--jt-green-dark)] disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? "Signing in..." : "Access dashboard"}
                {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
