"use client";

import { AlertTriangle, ScanText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, MoneyInput, Textarea } from "@/components/ui/field";
import { captureToBatch } from "@/lib/ai/capture-batch";
import { readCapture } from "@/lib/ai/client";
import { priceToCents, type ExtractedProduct } from "@/lib/ai/extract";
import { useImportResearch } from "@/lib/data/hooks";
import { getRepository } from "@/lib/data/repository";
import { centsToInput, eurosToCents } from "@/lib/money";

/** Importer un produit vu sur Temu, SHEIN ou ailleurs, à partir d'une capture d'écran faite par un associé. */
export function CaptureImport() {
  const router = useRouter();
  const importBatch = useImportResearch();
  const fileInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState<ExtractedProduct | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", url: "", platform: "", category: "", price: "", qty: "2", shipping: "0,00", shippingKnown: false, notes: "" });

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setRead(null);
    setWarning(null);
    setF({ name: "", url: "", platform: "", category: "", price: "", qty: "2", shipping: "0,00", shippingKnown: false, notes: "" });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Capture trop lourde (4 Mo maximum)");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setReading(true);
    try {
      const product = await readCapture(file);
      const price = priceToCents(product.price, product.currency);
      setRead(product);
      setWarning(price.warning);
      setF((s) => ({
        ...s,
        name: product.name,
        platform: product.platform ?? s.platform,
        price: price.cents !== null ? centsToInput(price.cents) : "",
      }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lecture impossible");
    } finally {
      setReading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  let priceCents: number | null = null;
  let shippingCents = 0;
  let formError: string | null = null;
  try {
    priceCents = f.price.trim() ? eurosToCents(f.price) : null;
    shippingCents = eurosToCents(f.shipping || "0");
  } catch (e) {
    formError = e instanceof Error ? e.message : "Montant invalide";
  }
  const qty = Number(f.qty);
  if (!formError && (!Number.isInteger(qty) || qty < 1)) formError = "Quantité de test : un entier à partir de 1";
  if (!formError && !f.name.trim()) formError = "Nom requis";
  if (!formError && f.url.trim() && !/^https?:\/\//i.test(f.url.trim())) formError = "Le lien doit commencer par https://";

  async function save() {
    if (!read || formError) return;
    const batch = captureToBatch(
      { name: f.name, url: f.url, platform: f.platform, category: f.category, unitPriceCents: priceCents, testQuantity: qty, shippingCents, shippingKnown: f.shippingKnown, notes: f.notes },
      read,
    );
    try {
      await importBatch.mutateAsync(batch);
      const item = (await getRepository().listRadarItems()).find((i) => i.ref === batch.items[0].ref);
      toast.success("Fiche ajoutée au radar");
      setOpen(false);
      reset();
      if (item) router.push(`/radar/${item.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Ajout impossible");
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <ScanText />
        Importer une capture
      </Button>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) reset();
        }}
        title="Importer depuis une capture"
        description="Faites une capture d'écran d'une fiche Temu, SHEIN, AliExpress ou autre. L'IA recopie ce qui est écrit, vous vérifiez avant d'ajouter."
        footer={
          read ? (
            <>
              <Button onClick={reset}>Recommencer</Button>
              <Button variant="primary" onClick={save} disabled={!!formError || importBatch.isPending}>
                {importBatch.isPending ? "Ajout…" : "Ajouter au radar"}
              </Button>
            </>
          ) : undefined
        }
      >
        <input
          ref={fileInput}
          id="capture-file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {!read ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-6 text-center">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Capture" className="max-h-48 rounded-md" />
            ) : null}
            <p className="text-sm text-muted">
              {reading ? "Lecture de la capture par l'IA…" : "Le titre, le prix et les caractéristiques doivent être visibles sur la capture."}
            </p>
            <Button variant="primary" onClick={() => fileInput.current?.click()} disabled={reading}>
              {reading ? "Lecture…" : "Choisir une capture"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex gap-3">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Capture" className="h-28 w-auto shrink-0 rounded-md border border-border" />
              ) : null}
              <div className="flex flex-col gap-1 text-xs text-muted">
                <Badge tone="warning" className="w-fit">
                  Lu par l&apos;IA : à vérifier
                </Badge>
                {read.original_price ? <span>Prix barré affiché : {read.original_price}</span> : null}
                {read.sold ? <span>Ventes : {read.sold}</span> : null}
                {read.rating ? <span>Avis : {read.rating}</span> : null}
                {read.shipping ? <span>Livraison : {read.shipping}</span> : null}
              </div>
            </div>
            {warning ? (
              <p className="flex items-start gap-2 rounded-lg bg-warning-soft p-2.5 text-sm text-warning">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                {warning}
              </p>
            ) : null}
            <Field label="Nom" htmlFor="cap-name">
              <Input id="cap-name" value={f.name} onChange={set("name")} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Prix unitaire (€)" htmlFor="cap-price" hint="Tel qu'affiché, à vérifier au panier">
                <MoneyInput id="cap-price" value={f.price} onChange={set("price")} placeholder="0,00" />
              </Field>
              <Field label="Quantité de test" htmlFor="cap-qty">
                <Input id="cap-qty" inputMode="numeric" value={f.qty} onChange={set("qty")} />
              </Field>
              <Field label="Port total (€)" htmlFor="cap-ship">
                <MoneyInput id="cap-ship" value={f.shipping} onChange={set("shipping")} />
              </Field>
              <Field label="Site" htmlFor="cap-platform">
                <Input id="cap-platform" value={f.platform} onChange={set("platform")} placeholder="Temu, SHEIN…" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.shippingKnown} onChange={(e) => setF((s) => ({ ...s, shippingKnown: e.target.checked }))} />
              J&apos;ai vu ce montant de port au panier
            </label>
            <Field label="Lien de la fiche" htmlFor="cap-url" hint="Collez l'adresse de la page, pour la retrouver.">
              <Input id="cap-url" value={f.url} onChange={set("url")} placeholder="https://" />
            </Field>
            <Field label="Catégorie" htmlFor="cap-cat">
              <Input id="cap-cat" value={f.category} onChange={set("category")} placeholder="Accessoires, maison…" />
            </Field>
            {read.characteristics.length ? (
              <div>
                <p className="text-[13px] font-medium">Caractéristiques lues (non vérifiées)</p>
                <ul className="mt-1 text-sm text-muted">
                  {read.characteristics.map((c) => (
                    <li key={c.label}>
                      {c.label} : {c.value}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <Field label="Notes" htmlFor="cap-notes">
              <Textarea id="cap-notes" rows={2} value={f.notes} onChange={set("notes")} />
            </Field>
            {formError ? <p className="text-sm text-negative">{formError}</p> : null}
          </div>
        )}
      </Dialog>
    </>
  );
}
