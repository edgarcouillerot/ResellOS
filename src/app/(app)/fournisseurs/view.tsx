"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Factory, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useCreateSupplier, useDeleteSupplier, useOffers, useSuppliers, useUpdateSupplier } from "@/lib/data/hooks";
import { INTEGRATION_LABELS } from "@/lib/data/labels";
import { supplierFormSchema, type SupplierFormValues } from "@/lib/data/schemas";
import type { Supplier, SupplierInput } from "@/lib/data/types";

function toForm(s?: Supplier | null): SupplierFormValues {
  return {
    name: s?.name ?? "",
    website: s?.website ?? "",
    country: s?.country ?? "",
    delivery_days_min: s?.delivery_days_min?.toString() ?? "",
    delivery_days_max: s?.delivery_days_max?.toString() ?? "",
    min_order_qty: s?.min_order_qty?.toString() ?? "",
    ships_to_customer: s?.ships_to_customer ?? false,
    integration: s?.integration ?? "aucune",
    reliability: s?.reliability?.toString() ?? "",
    return_policy: s?.return_policy ?? "",
    notes: s?.notes ?? "",
  };
}

function fromForm(v: SupplierFormValues): SupplierInput {
  const n = (x: string) => (x.trim() === "" ? null : parseInt(x, 10));
  const t = (x: string) => (x.trim() === "" ? null : x.trim());
  return {
    name: v.name.trim(),
    website: t(v.website),
    country: t(v.country),
    delivery_days_min: n(v.delivery_days_min),
    delivery_days_max: n(v.delivery_days_max),
    min_order_qty: n(v.min_order_qty),
    ships_to_customer: v.ships_to_customer,
    integration: v.integration,
    reliability: n(v.reliability),
    return_policy: t(v.return_policy),
    notes: t(v.notes),
  };
}

export function SuppliersView() {
  const params = useSearchParams();
  const router = useRouter();
  const suppliers = useSuppliers();
  const offers = useOffers();
  const del = useDeleteSupplier();
  const [editing, setEditing] = useState<Supplier | "new" | null>(() => (params.get("nouveau") ? "new" : null));

  useEffect(() => {
    if (params.get("nouveau")) router.replace("/fournisseurs", { scroll: false });
  }, [params, router]);

  return (
    <>
      <PageHeader
        eyebrow="Produits" title="Fournisseurs"
        description="Fiches fournisseurs vérifiées à la main. La recherche automatique arrive en phase 4."
        actions={
          <Button variant="primary" onClick={() => setEditing("new")}>
            <Plus /> Nouveau fournisseur
          </Button>
        }
      />
      {suppliers.error ? <ErrorState error={suppliers.error} /> : null}
      {!suppliers.data ? (
        <Skeleton className="h-40 w-full" />
      ) : suppliers.data.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Factory />}
            title="Aucun fournisseur"
            description="Enregistrez les fournisseurs que vous étudiez pour comparer leurs offres."
            action={
              <Button variant="primary" size="sm" onClick={() => setEditing("new")}>
                Ajouter un fournisseur
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {suppliers.data.map((s) => {
            const count = offers.data?.filter((o) => o.supplier_id === s.id).length ?? 0;
            return (
              <Card key={s.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{s.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {[s.country, s.delivery_days_min !== null || s.delivery_days_max !== null ? `${s.delivery_days_min ?? "?"}–${s.delivery_days_max ?? "?"} j` : null]
                        .filter(Boolean)
                        .join(" · ") || "Pays et délais non renseignés"}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(s)} aria-label={`Modifier ${s.name}`}>
                      <Pencil />
                    </Button>
                    <ConfirmButton
                      size="icon"
                      ariaLabel={`Supprimer ${s.name}`}
                      title={`Supprimer ${s.name} ?`}
                      description="Les offres liées seront conservées, sans fournisseur."
                      onConfirm={async () => {
                        try {
                          await del.mutateAsync(s.id);
                        } catch (e) {
                          toast.error(e instanceof Error ? e.message : "Erreur");
                        }
                      }}
                    >
                      <Trash2 />
                    </ConfirmButton>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={s.integration === "aucune" ? "neutral" : "accent"}>Intégration : {INTEGRATION_LABELS[s.integration]}</Badge>
                  {s.ships_to_customer ? <Badge tone="positive">Expédie aux clients</Badge> : null}
                  {s.min_order_qty ? <Badge>Min. {s.min_order_qty} u.</Badge> : null}
                  {s.reliability ? <Badge>Fiabilité {s.reliability}/5</Badge> : null}
                  <Badge>{count} offre{count > 1 ? "s" : ""}</Badge>
                </div>
                {s.website ? (
                  <a href={s.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 self-start text-xs text-accent hover:underline">
                    Site officiel <ExternalLink className="size-3" />
                  </a>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
      {editing ? <SupplierDialog key={editing === "new" ? "new" : editing.id} supplier={editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function SupplierDialog({ supplier, onClose }: { supplier: Supplier | "new" | null; onClose: () => void }) {
  const create = useCreateSupplier();
  const update = useUpdateSupplier();
  const existing = supplier && supplier !== "new" ? supplier : null;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({ resolver: zodResolver(supplierFormSchema), defaultValues: toForm(existing) });

  const submit = handleSubmit(async (v) => {
    try {
      if (existing) await update.mutateAsync({ id: existing.id, patch: fromForm(v) });
      else await create.mutateAsync(fromForm(v));
      toast.success(existing ? "Fournisseur modifié" : "Fournisseur ajouté");
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    }
  });

  return (
    <Dialog
      open={supplier !== null}
      onOpenChange={(o) => !o && onClose()}
      title={existing ? "Modifier le fournisseur" : "Nouveau fournisseur"}
      footer={
        <>
          <Button onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={submit} disabled={isSubmitting}>
            Enregistrer
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Nom" htmlFor="sup-name" error={errors.name?.message}>
          <Input id="sup-name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Site officiel" htmlFor="sup-web" error={errors.website?.message} className="col-span-2">
            <Input id="sup-web" type="url" placeholder="https://…" {...register("website")} />
          </Field>
          <Field label="Pays" htmlFor="sup-country">
            <Input id="sup-country" {...register("country")} />
          </Field>
          <Field label="Minimum de commande" htmlFor="sup-moq" error={errors.min_order_qty?.message}>
            <Input id="sup-moq" inputMode="numeric" {...register("min_order_qty")} />
          </Field>
          <Field label="Délai min. (jours)" htmlFor="sup-dmin" error={errors.delivery_days_min?.message}>
            <Input id="sup-dmin" inputMode="numeric" {...register("delivery_days_min")} />
          </Field>
          <Field label="Délai max. (jours)" htmlFor="sup-dmax" error={errors.delivery_days_max?.message}>
            <Input id="sup-dmax" inputMode="numeric" {...register("delivery_days_max")} />
          </Field>
          <Field label="Intégration" htmlFor="sup-int">
            <Select id="sup-int" {...register("integration")}>
              {Object.entries(INTEGRATION_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Fiabilité constatée" htmlFor="sup-rel">
            <Select id="sup-rel" {...register("reliability")}>
              <option value="">Non évaluée</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}/5
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-[var(--accent)]" {...register("ships_to_customer")} />
          Expédie directement aux clients (vérifié auprès du fournisseur)
        </label>
        <Field label="Conditions de retour" htmlFor="sup-ret">
          <Textarea id="sup-ret" rows={2} className="min-h-0" {...register("return_policy")} />
        </Field>
        <Field label="Notes (avis vérifiés, conditions…)" htmlFor="sup-notes">
          <Textarea id="sup-notes" rows={3} {...register("notes")} />
        </Field>
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
