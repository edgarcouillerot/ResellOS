"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useChannels } from "@/lib/data/hooks";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_ORDER } from "@/lib/data/labels";
import { linesToArray, productFormSchema, type ProductFormValues } from "@/lib/data/schemas";
import type { Product, ProductInput } from "@/lib/data/types";

export function productToForm(p?: Product | null): ProductFormValues {
  return {
    title: p?.title ?? "",
    category: p?.category ?? "",
    brand: p?.brand ?? "",
    status: p?.status ?? "idee",
    description: p?.description ?? "",
    dimensions: p?.dimensions ?? "",
    weight_g: p?.weight_g?.toString() ?? "",
    included_accessories: (p?.included_accessories ?? []).join("\n"),
    verified_features: (p?.verified_features ?? []).join("\n"),
    target_channel_id: p?.target_channel_id ?? "",
    notes: p?.notes ?? "",
  };
}

export function formToProduct(v: ProductFormValues): Partial<ProductInput> {
  const nullIfEmpty = (s: string) => (s.trim() === "" ? null : s.trim());
  return {
    title: v.title.trim(),
    category: nullIfEmpty(v.category),
    brand: nullIfEmpty(v.brand),
    status: v.status,
    description: nullIfEmpty(v.description),
    dimensions: nullIfEmpty(v.dimensions),
    weight_g: v.weight_g ? parseInt(v.weight_g, 10) : null,
    included_accessories: linesToArray(v.included_accessories),
    verified_features: linesToArray(v.verified_features),
    target_channel_id: v.target_channel_id || null,
    notes: nullIfEmpty(v.notes),
  };
}

export function ProductForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Product | null;
  submitLabel: string;
  onSubmit: (values: Partial<ProductInput>) => Promise<unknown>;
  onCancel?: () => void;
}) {
  const channels = useChannels();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({ resolver: zodResolver(productFormSchema), defaultValues: productToForm(initial) });

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(formToProduct(v)))} className="flex flex-col gap-5" noValidate>
      <Field label="Titre" htmlFor="title" error={errors.title?.message}>
        <Input id="title" autoFocus={!initial} aria-invalid={!!errors.title} {...register("title")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Catégorie" htmlFor="category" error={errors.category?.message}>
          <Input id="category" placeholder="Décoration, bureau…" {...register("category")} />
        </Field>
        <Field label="Marque" htmlFor="brand" error={errors.brand?.message}>
          <Input id="brand" {...register("brand")} />
        </Field>
        <Field label="Étape" htmlFor="status">
          <Select id="status" {...register("status")}>
            {PRODUCT_STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {PRODUCT_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Description" htmlFor="description" error={errors.description?.message}>
        <Textarea id="description" rows={4} {...register("description")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Dimensions" htmlFor="dimensions" hint="Mesurées sur l'exemplaire" error={errors.dimensions?.message}>
          <Input id="dimensions" placeholder="20 × 12 × 8 cm" {...register("dimensions")} />
        </Field>
        <Field label="Poids (g)" htmlFor="weight_g" error={errors.weight_g?.message}>
          <Input id="weight_g" inputMode="numeric" {...register("weight_g")} />
        </Field>
        <Field label="Canal visé" htmlFor="target_channel_id">
          <Select id="target_channel_id" {...register("target_channel_id")}>
            <option value="">Non défini</option>
            {channels.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Caractéristiques vérifiées"
          htmlFor="verified_features"
          hint="Une par ligne. Seules celles-ci seront utilisées dans les annonces."
          error={errors.verified_features?.message}
        >
          <Textarea id="verified_features" rows={4} {...register("verified_features")} />
        </Field>
        <Field label="Accessoires inclus" htmlFor="included_accessories" hint="Un par ligne." error={errors.included_accessories?.message}>
          <Textarea id="included_accessories" rows={4} {...register("included_accessories")} />
        </Field>
      </div>
      <Field label="Notes internes" htmlFor="notes" error={errors.notes?.message}>
        <Textarea id="notes" rows={3} {...register("notes")} />
      </Field>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" onClick={onCancel}>
            Annuler
          </Button>
        ) : null}
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
