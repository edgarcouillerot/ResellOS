"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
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
    <div className="enter w-full max-w-[400px]">
      <div className="mb-8">
        <h2 className="font-display text-4xl">Bon retour.</h2>
        <p className="mt-2 text-[15px] text-muted">Connectez-vous à votre espace.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-5 rounded-3xl border border-border bg-surface p-6 shadow-lg">
        {misconfigured ? (
          <ErrorState error={new Error("Configuration manquante : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.")} />
        ) : null}
        <Field label="Adresse e-mail" htmlFor="email">
          <Input
            id="email"
            className="h-12"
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
            className="h-12"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error ? <ErrorState error={error} /> : null}
        <Button type="submit" variant="primary" size="lg" className="mt-1" disabled={busy || misconfigured}>
          {busy ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-faint">
        Accès réservé aux deux associés. Les comptes sont créés par l&apos;administrateur.
      </p>
    </div>
  );
}
