"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { ErrorState } from "@/components/ui/states";
import { getRepository } from "@/lib/data/repository";
import { DATA_BACKEND, isSupabaseConfigured } from "@/lib/supabase/env";
import { useQueryClient } from "@tanstack/react-query";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const misconfigured = DATA_BACKEND === "supabase" && !isSupabaseConfigured;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await getRepository().signIn(email, password);
      qc.clear();
      const next = params.get("suite");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center gap-3">
        <Logo />
        <h1 className="text-lg font-semibold tracking-tight">Connexion à ResellOS</h1>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
        {misconfigured ? (
          <ErrorState error={new Error("Configuration manquante : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.")} />
        ) : null}
        <Field label="Adresse e-mail" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Mot de passe" htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error ? <ErrorState error={error} /> : null}
        <Button type="submit" variant="primary" size="lg" disabled={busy || misconfigured}>
          {busy ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs text-faint">
        Accès réservé aux deux associés. Les comptes sont créés par l&apos;administrateur.
      </p>
    </div>
  );
}
