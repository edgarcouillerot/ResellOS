import { Suspense } from "react";
import { Logo } from "@/components/shell/app-shell";
import { LoginForm } from "./login-form";

export const metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Panneau de marque */}
      <section className="grain sheen relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(150deg,var(--hero-from),var(--hero-via)_45%,var(--hero-to))] px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-10 text-[#f4efe2] lg:px-14 lg:py-12">
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-32 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(217_182_106/0.35),transparent_65%)] blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgb(79_191_151/0.25),transparent_65%)] blur-2xl" />
        <div className="enter relative flex items-center gap-3">
          <Logo />
          <span className="font-display text-[26px] leading-none">ResellOS</span>
        </div>
        <div className="stagger relative mt-12 max-w-xl lg:mt-0">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#d9b66a] uppercase">Maison d&apos;achat-revente</p>
          <h1 className="mt-4 font-display text-[44px] leading-[1.02] sm:text-6xl lg:text-[76px]">
            Achetez malin.
            <br />
            <span className="text-gold-gradient italic">Revendez mieux.</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#f4efe2]/75 lg:text-base">
            Un lien suffit pour ajouter un produit. Coûts, marges et prix conseillés se calculent tout seuls.
          </p>
        </div>
        <ul className="stagger relative mt-10 hidden gap-3 text-[13px] text-[#f4efe2]/80 sm:flex lg:mt-0">
          {["Ajout par lien", "Prix conseillés", "Suivi à deux"].map((t) => (
            <li key={t} className="rounded-full border border-[#f4efe2]/15 bg-white/5 px-3.5 py-1.5 backdrop-blur">
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* Formulaire */}
      <section className="flex items-center justify-center px-5 py-10 lg:px-12">
        <Suspense>
          <LoginForm />
        </Suspense>
      </section>
    </div>
  );
}
