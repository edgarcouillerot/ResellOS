"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, MoneyInput, Select, Textarea } from "@/components/ui/field";
import { useCreateOffer, useSelectOffer, useSettings, useSuppliers } from "@/lib/data/hooks";
import { offerFormSchema, type OfferFormValues } from "@/lib/data/schemas";
import { centsToInput, eurosToCents, formatCents } from "@/lib/money";
import { computeUnitCost } from "@/lib/pricing/engine";

export function OfferDialog({
  productId,
  open,
  onOpenChange,
  hasSelected,
}: {
  productId: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  hasSelected: boolean;
}) {
  const suppliers = useSuppliers();
  const settings = useSettings();
  const create = useCreateOffer();
  const select = useSelectOffer();
  const [retain, setRetain] = useState(!hasSelected);
  const defaults = (): OfferFormValues => ({
    supplier_id: "",
    url: "",
    unit_price: "",
    quantity: "1",
    inbound_shipping: "",
    customs_duty: settings.data ? centsToInput(settings.data.default_customs_duty_cents) : "",
    other_costs: "",
    notes: "",
  });
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OfferFormValues>({ resolver: zodResolver(offerFormSchema), defaultValues: defaults() });

  const v = useWatch({ control });
  let preview: number | null = null;
  try {
    const q = parseInt(v.quantity ?? "", 10);
    if (v.unit_price && q >= 1) {
      preview = computeUnitCost({
        unitPrice: eurosToCents(v.unit_price),
        quantity: q,
        inboundShipping: eurosToCents(v.inbound_shipping || "0"),
        customsDutyPerUnit: eurosToCents(v.customs_duty || "0"),
        otherSourcingCosts: eurosToCents(v.other_costs || "0"),
      }).landedCost;
    }
  } catch {
    preview = null;
  }

  const submit = handleSubmit(async (f) => {
    try {
      const offer = await create.mutateAsync({
        product_id: productId,
        supplier_id: f.supplier_id || null,
        url: f.url || null,
        unit_price_cents: eurosToCents(f.unit_price),
        quantity: parseInt(f.quantity, 10),
        inbound_shipping_cents: eurosToCents(f.inbound_shipping || "0"),
        customs_duty_cents: eurosToCents(f.customs_duty || "0"),
        other_costs_cents: eurosToCents(f.other_costs || "0"),
        origin: "manuel",
        observed_at: new Date().toISOString(),
        is_selected: false,
        notes: f.notes || null,
      });
      if (retain) await select.mutateAsync({ productId, offerId: offer.id });
      toast.success("Offre ajoutée");
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nouvelle offre fournisseur"
      description="Saisissez les montants tels que facturés. Rien n'est récupéré automatiquement."
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button variant="primary" onClick={submit} disabled={isSubmitting}>
            Ajouter l&apos;offre
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field
          label="Fournisseur"
          htmlFor="supplier_id"
          hint={
            suppliers.data?.length === 0 ? (
              <>
                Aucun fournisseur enregistré.{" "}
                <Link href="/fournisseurs?nouveau=1" className="text-accent underline">
                  En ajouter un
                </Link>
              </>
            ) : undefined
          }
        >
          <Select id="supplier_id" {...register("supplier_id")}>
            <option value="">Non renseigné</option>
            {suppliers.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Lien vers l'offre" htmlFor="url" error={errors.url?.message}>
          <Input id="url" type="url" placeholder="https://…" {...register("url")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prix unitaire" htmlFor="unit_price" error={errors.unit_price?.message}>
            <MoneyInput id="unit_price" aria-invalid={!!errors.unit_price} {...register("unit_price")} />
          </Field>
          <Field label="Quantité commandée" htmlFor="quantity" error={errors.quantity?.message}>
            <Input id="quantity" inputMode="numeric" {...register("quantity")} />
          </Field>
          <Field label="Port (total)" htmlFor="inbound_shipping" error={errors.inbound_shipping?.message}>
            <MoneyInput id="inbound_shipping" {...register("inbound_shipping")} />
          </Field>
          <Field label="Douane par article" htmlFor="customs_duty" hint="Hors UE : 3 € de droit + 2 € de frais par catégorie d'article et par colis (douane.gouv.fr). Pour un colis de 10 articles identiques, divisez par 10." error={errors.customs_duty?.message}>
            <MoneyInput id="customs_duty" {...register("customs_duty")} />
          </Field>
          <Field label="Autres frais (total)" htmlFor="other_costs" error={errors.other_costs?.message} className="col-span-2">
            <MoneyInput id="other_costs" {...register("other_costs")} />
          </Field>
        </div>
        <Field label="Notes" htmlFor="offer-notes">
          <Textarea id="offer-notes" rows={2} className="min-h-0" {...register("notes")} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={retain} onChange={(e) => setRetain(e.target.checked)} className="size-4 accent-[var(--accent)]" />
          Retenir cette offre pour le calcul de rentabilité
        </label>
        <div className="flex items-baseline justify-between rounded-lg bg-bg-subtle px-3 py-2 text-sm">
          <span className="text-muted">Coût de revient par unité</span>
          <span className="tabular font-semibold">{preview !== null ? formatCents(preview) : "—"}</span>
        </div>
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
