"use client";

import { ArrowRight, Check, ChevronDown, ImagePlus, Link2, Loader2, ScanText, Sparkles, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ProductForm } from "@/components/products/product-form";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, MoneyInput } from "@/components/ui/field";
import { readCapture } from "@/lib/ai/client";
import { priceToCents, type ExtractedProduct } from "@/lib/ai/extract";
import { useCreateOffer, useCreateProduct, useCreateSupplier, useSuppliers } from "@/lib/data/hooks";
import { usePricingContext } from "@/lib/data/use-pricing-context";
import { saleDefaults, taxFromSettings } from "@/lib/pricing/context";
import { suggestPrices } from "@/lib/pricing/engine";
import type { ProductInput } from "@/lib/data/types";
import { centsToInput, eurosToCents } from "@/lib/money";
import { NON_EU_SITES, draftToProduct, supplierFromLink } from "@/lib/quick-add/build";
import { parseProductLink } from "@/lib/quick-add/link";
import { cn } from "@/lib/cn";

export function NewProduct() {
  const params = useSearchParams();
  const [detailed, setDetailed] = useState(params.get("mode") === "detail");
  return (
    <>
      <PageHeader
        eyebrow="Ajout express"
        title="Un lien. C'est tout."
        description="Collez le lien du produit (Temu, SHEIN, AliExpress, Amazon, Vinted…). Ajoutez une capture si vous voulez que l'IA remplisse le reste."
      />
      {detailed ? <DetailedForm /> : <QuickAdd initial={params.get("lien") ?? ""} />}
      <button
        onClick={() => setDetailed((v) => !v)}
        className="mx-auto mt-8 flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-text"
      >
        {detailed ? "Revenir à l'ajout express" : "Je préfère tout saisir moi-même"}
        <ChevronDown className={cn("size-4 transition-transform duration-200", detailed && "rotate-180")} />
      </button>
    </>
  );
}

function QuickAdd({ initial }: { initial: string }) {
  const router = useRouter();
  const { settings, channel } = usePricingContext();
  const suppliers = useSuppliers();
  const createProduct = useCreateProduct();
  const createSupplier = useCreateSupplier();
  const createOffer = useCreateOffer();

  const [raw, setRaw] = useState(initial);
  const link = useMemo(() => parseProductLink(raw), [raw]);
  const typedName = !link && raw.trim().length >= 2 ? raw.trim() : "";
  const [titleEdit, setTitleEdit] = useState<{ for: string; value: string } | null>(null);
  const [price, setPrice] = useState("");
  const [capture, setCapture] = useState<{ file: File; preview: string; data: ExtractedProduct | null; warning: string | null } | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Nom affiché : saisi à la main > lu par l'IA > déduit du lien > texte tapé
  const autoTitle = capture?.data?.name ?? link?.title ?? typedName;
  const key = `${link?.url ?? typedName}|${capture?.data?.name ?? ""}`;
  const title = titleEdit && titleEdit.for === key ? titleEdit.value : autoTitle;
  const ready = Boolean(link || typedName || capture?.data);

  useEffect(() => {
    if (!initial) inputRef.current?.focus();
  }, [initial]);

  useEffect(() => () => {
    if (capture) URL.revokeObjectURL(capture.preview);
  }, [capture]);

  const onCapture = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Choisissez une image (capture d'écran de la fiche produit).");
      return;
    }
    const preview = URL.createObjectURL(file);
    setCapture({ file, preview, data: null, warning: null });
    setReading(true);
    try {
      const data = await readCapture(file);
      const { cents, warning } = priceToCents(data.price, data.currency);
      setCapture({ file, preview, data, warning });
      if (cents !== null && !price) setPrice(centsToInput(cents));
      toast.success("Capture lue : vérifiez les informations");
    } catch (e) {
      setCapture({ file, preview, data: null, warning: null });
      toast.error(e instanceof Error ? e.message : "Lecture impossible");
    } finally {
      setReading(false);
    }
  };

  // Coller une capture d'écran (⌘V) n'importe où sur la page
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) {
        e.preventDefault();
        void onCapture(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  let priceCents: number | null = null;
  let priceError: string | undefined;
  if (price.trim()) {
    try {
      priceCents = eurosToCents(price);
    } catch {
      priceError = "Montant invalide (ex. 4,99)";
    }
  }

  const submit = async () => {
    if (!title.trim()) {
      toast.error("Donnez un nom au produit.");
      return;
    }
    if (priceError) return;
    setSaving(true);
    try {
      const customs = link?.site && NON_EU_SITES.has(link.site.key) ? (settings?.default_customs_duty_cents ?? 0) : 0;
      const draft = draftToProduct({ link, title, priceCents, capture: capture?.data ?? null });
      // Canal visé : Vinted par défaut. Prix visé : palier « standard » calculé avec vos réglages, à ajuster.
      draft.target_channel_id = channel?.id ?? null;
      if (priceCents !== null && settings) {
        const standard = suggestPrices(priceCents + customs, saleDefaults(settings, channel), taxFromSettings(settings), [], {
          competitifBp: settings.target_margin_competitif_bp,
          standardBp: settings.target_margin_standard_bp,
          superieurBp: settings.target_margin_superieur_bp,
        }).find((x) => x.tier === "standard");
        if (standard) {
          draft.target_price_cents = standard.price;
          draft.notes = [draft.notes, "Prix visé proposé automatiquement (objectif de marge « standard », pas un prix de marché) : à ajuster."]
            .filter(Boolean)
            .join("\n");
        }
      }
      const product = await createProduct.mutateAsync(draft);
      if (priceCents !== null) {
        let supplierId: string | null = null;
        if (link) {
          const name = supplierFromLink(link).name;
          const existing = suppliers.data?.find((s) => s.name.toLowerCase() === name.toLowerCase());
          supplierId = existing?.id ?? (await createSupplier.mutateAsync(supplierFromLink(link))).id;
        }
        await createOffer.mutateAsync({
          product_id: product.id,
          supplier_id: supplierId,
          url: link?.url ?? null,
          unit_price_cents: priceCents,
          quantity: 1,
          inbound_shipping_cents: 0,
          customs_duty_cents: customs,
          other_costs_cents: 0,
          origin: capture?.data ? "import" : "manuel",
          observed_at: new Date().toISOString(),
          is_selected: true,
          notes: capture?.data ? "Prix lu par l'IA sur une capture : à vérifier." : null,
        });
      }
      toast.success("Produit ajouté au catalogue");
      router.push(`/catalogue/${product.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      {/* Champ principal */}
      <div
        className={cn(
          "group relative rounded-[28px] border bg-surface p-2 shadow-lg transition-[border-color,box-shadow] duration-200",
          ready ? "border-gold/50" : "border-border focus-within:border-gold/60 focus-within:shadow-[var(--shadow-lg),0_0_0_6px_rgb(180_138_58/0.12)]",
        )}
      >
        <label htmlFor="quick-input" className="sr-only">
          Lien ou nom du produit
        </label>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "ml-1 flex size-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300",
              ready ? "bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] text-[#1d1608]" : "bg-bg-subtle text-faint",
            )}
          >
            {ready ? <Check className="size-5" strokeWidth={2.5} /> : <Link2 className="size-5" />}
          </span>
          <input
            ref={inputRef}
            id="quick-input"
            aria-label="Lien ou nom du produit"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="Collez un lien… ou tapez un nom"
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-faint"
          />
          {raw ? (
            <button
              onClick={() => {
                setRaw("");
                setTitleEdit(null);
                inputRef.current?.focus();
              }}
              className="press mr-1 rounded-full p-2 text-faint hover:bg-surface-hover"
              aria-label="Effacer"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      {!ready ? <Hints onPick={() => fileRef.current?.click()} /> : null}

      {/* Aperçu de la fiche */}
      {ready ? (
        <Card className="enter overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-bg/50 px-5 py-3">
            {link ? (
              <>
                <Badge tone="gold">{link.site?.name ?? link.host.replace(/^www\./, "")}</Badge>
                {link.externalId ? <Badge>Réf. {link.externalId.length > 12 ? `…${link.externalId.slice(-8)}` : link.externalId}</Badge> : null}
                {link.isShortLink ? <Badge tone="warning">Lien court : ajoutez une capture pour le nom</Badge> : null}
                {!link.title && !link.isShortLink && !capture?.data ? (
                  <Badge tone="warning">Le lien ne contient pas le nom</Badge>
                ) : null}
              </>
            ) : typedName ? (
              <Badge>Saisie manuelle</Badge>
            ) : null}
            {capture?.data ? (
              <Badge tone="accent">
                <Sparkles className="size-3" /> Lu par l&apos;IA : à vérifier
              </Badge>
            ) : null}
          </div>

          <CardBody className="grid gap-5 pt-5 md:grid-cols-[1fr_200px]">
            <div className="flex flex-col gap-4">
              <Field label="Nom du produit" htmlFor="quick-title" hint={!title ? "Le lien ne le donne pas : tapez-le, ou ajoutez une capture." : undefined}>
                <Input
                  id="quick-title"
                  value={title}
                  onChange={(e) => setTitleEdit({ for: key, value: e.target.value })}
                  className="h-12 font-display text-[22px]"
                  placeholder="Nom du produit"
                />
              </Field>
              <Field
                label="Prix d'achat unitaire (facultatif)"
                htmlFor="quick-price"
                error={priceError}
                hint={capture?.warning ?? "Sert à calculer coût de revient, marge et prix conseillés."}
              >
                <MoneyInput id="quick-price" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0,00" className="h-12" wrapperClassName="sm:w-48" />
              </Field>
              {capture?.data?.characteristics.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {capture.data.characteristics.slice(0, 8).map((c) => (
                    <span key={c.label} className="rounded-full bg-bg-subtle px-2.5 py-1 text-[12px] text-muted">
                      {c.label} : <span className="text-text">{c.value}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <CaptureDrop
              preview={capture?.preview ?? null}
              reading={reading}
              onPick={() => fileRef.current?.click()}
              onClear={() => setCapture(null)}
            />
          </CardBody>

          <div className="flex flex-col-reverse gap-2 border-t border-border bg-bg/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] text-faint">
              Rien n&apos;est lu sur le site lui-même : le nom vient de l&apos;adresse, ou de votre capture.
            </p>
            <Button variant="primary" size="lg" onClick={submit} disabled={saving || reading || !title.trim()}>
              {saving ? <Loader2 className="animate-spin" /> : null}
              {saving ? "Ajout…" : "Ajouter au catalogue"}
              {!saving ? <ArrowRight /> : null}
            </Button>
          </div>
        </Card>
      ) : null}

      <input
        ref={fileRef}
        id="quick-capture"
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label="Capture d'écran de la fiche produit"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onCapture(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function Hints({ onPick }: { onPick: () => void }) {
  const steps = [
    { icon: <Link2 />, title: "Collez le lien", text: "Copié depuis l'appli ou le site du fournisseur." },
    { icon: <ScanText />, title: "Ou une capture", text: "⌘V ou bouton ci-dessous : l'IA lit nom, prix, détails." },
    { icon: <Sparkles />, title: "C'est rempli", text: "Coût, marge et prix conseillés se calculent ensuite." },
  ];
  return (
    <div className="stagger grid gap-3 sm:grid-cols-3">
      {steps.map((s, i) => (
        <div key={s.title} className="rounded-2xl border border-border bg-surface/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-accent [&_svg]:size-4">{s.icon}</span>
            <span className="text-[11px] font-semibold text-faint tabular">0{i + 1}</span>
          </div>
          <p className="mt-3 text-[14px] font-semibold">{s.title}</p>
          <p className="mt-0.5 text-[13px] text-muted">{s.text}</p>
        </div>
      ))}
      <button
        onClick={onPick}
        className="press flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong bg-surface/50 p-4 text-[14px] font-medium text-muted hover:text-text sm:col-span-3"
      >
        <ImagePlus className="size-4" /> Partir d&apos;une capture d&apos;écran
      </button>
    </div>
  );
}

function CaptureDrop({
  preview,
  reading,
  onPick,
  onClear,
}: {
  preview: string | null;
  reading: boolean;
  onPick: () => void;
  onClear: () => void;
}) {
  if (!preview) {
    return (
      <button
        onClick={onPick}
        className="press flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong bg-bg/60 p-4 text-center hover:border-gold/60"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-gold-soft text-gold-strong">
          <ImagePlus className="size-5" />
        </span>
        <span className="text-[13px] font-semibold">Ajouter une capture</span>
        <span className="text-[12px] text-muted">L&apos;IA remplit nom, prix et détails</span>
      </button>
    );
  }
  return (
    <div className="relative min-h-40 overflow-hidden rounded-2xl border border-border bg-bg">
      {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob) */}
      <img src={preview} alt="Capture ajoutée" className="h-full max-h-64 w-full object-cover object-top" />
      {reading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0a1411]/55 text-[#f4efe2] backdrop-blur-[2px]">
          <span className="scan-line absolute inset-x-0 h-16 bg-[linear-gradient(180deg,transparent,rgb(217_182_106/0.45),transparent)]" aria-hidden />
          <Loader2 className="size-5 animate-spin" />
          <span className="text-[13px] font-medium">L&apos;IA lit la capture…</span>
        </div>
      ) : (
        <button
          onClick={onClear}
          className="press absolute top-2 right-2 rounded-full bg-surface/90 p-1.5 text-muted shadow-sm"
          aria-label="Retirer la capture"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

function DetailedForm() {
  const router = useRouter();
  const create = useCreateProduct();
  return (
    <Card className="enter mx-auto max-w-3xl">
      <CardBody className="pt-5">
        <ProductForm
          submitLabel="Créer le produit"
          onCancel={() => router.back()}
          onSubmit={async (values) => {
            try {
              const p = await create.mutateAsync(values as ProductInput);
              toast.success("Produit créé");
              router.push(`/catalogue/${p.id}`);
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Erreur");
            }
          }}
        />
      </CardBody>
    </Card>
  );
}
