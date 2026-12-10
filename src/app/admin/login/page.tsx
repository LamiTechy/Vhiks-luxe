"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { LoaderCircle, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setBusy(false);
    if (res?.error) {
      setError("Those details didnâ€™t match an account.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-card border border-noir/10 bg-ivory-deep/40 p-7 dark:border-ivory/10 dark:bg-noir-soft"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold-deep dark:text-gold">
          <Lock size={18} aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-3xl">Admin</h1>
        <p className="mt-1 text-sm opacity-60">Sign in to manage Vhiks Luxe.</p>

        <label className="mt-6 block">
          <span className="label text-[9px] opacity-55">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-gold dark:border-ivory/15"
          />
        </label>
        <label className="mt-4 block">
          <span className="label text-[9px] opacity-55">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-gold dark:border-ivory/15"
          />
        </label>

        {error && (
          <p role="alert" className="mt-3 text-[13px] text-burgundy dark:text-rose">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mist mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:opacity-50 dark:bg-gold dark:text-noir"
        >
          {busy && <LoaderCircle size={15} className="animate-spin" aria-hidden />}
          {busy ? "Signing inâ€¦" : "Sign in"}
        </button>

        <p className="mt-4 text-center text-[12px] opacity-50">
          Demo access: admin@vhiksluxe.com Â· Vhiks!2026
        </p>
      </form>
    </div>
  );
}
