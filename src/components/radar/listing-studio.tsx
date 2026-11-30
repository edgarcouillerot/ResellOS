"use client";

import { AlertTriangle, Copy, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useUpdateRadarItem } from "@/lib/data/hooks";
import type { ListingDraft, RadarItem } from "@/lib/data/types";
import { formatCents } from "@/lib/money";
import { listingText, PLACEHOLDER } from "@/lib/studio/export";

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copié`);
  } catch {
    toast.error("Copie impossible : sélectionnez le texte à la main");
  }
}

export function ListingStudio({ item, price }: { item: RadarItem; price: number | null }) {
  const update = useUpdateRadarItem();
  const l = item.listing;
  const [title, setTitle] = useState(l.title ?? item.name);
  const [description, setDescription] = useState(l.description ?? "");
  const [features, setFeatures] = useState((l.features ?? []).join("\n"));
  const [dimensions, setDimensions] = useState(l.dimensions ?? "");
  const [included, setIncluded] = useState((l.included ?? []).join("\n"));
  const [keywords, setKeywords] = useState((l.keywords ?? []).join(", "));

  const draft: ListingDraft = {
    title: title.trim(),
    description: description.trim(),
    features: lines(features),
    dimensions: dimensions.trim() || null,
    included: lines(included),
    keywords: keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
  };
  const saved: ListingDraft = {
    title: (l.title ?? item.name).trim(),
    description: (l.description ?? "").trim(),
    features: l.features ?? [],
    dimensions: l.dimensions?.trim() || null,
    included: l.included ?? [],
    keywords: l.keywords ?? [],
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const full = listingText({ ...item, listing: draft }, price);
  const placeholders = PLACEHOLDER.test(full);

  async function save() {
    try {
      await update.mutateAsync({ id: item.id, patch: { listing: draft } });
      toast.success("Annonce enregistrée");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    }
  }

  return (
    <Card>
      <CardHeader
        title="Listing Studio"
        description="Brouillon d'annonce. Rien n'est ajouté qui ne figure dans la fiche : complétez ce que vous constatez à réception."
        action={
          <Button size="sm" variant={dirty ? "primary" : "secondary"} onClick={save} disabled={!dirty || update.isPending}>
            <Save />
            Enregistrer
          </Button>
        }
      />
      <CardBody className="flex flex-col gap-4">
        {placeholders ? (
          <p className="flex items-start gap-2 rounded-lg bg-warning-soft p-3 text-sm text-warning">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Des champs « [à …] » restent à compléter une fois l&apos;article reçu et mesuré. Ne publiez pas l&apos;annonce avant.
          </p>
        ) : null}
        <Field
          label="Titre"
          htmlFor="l-title"
          hint={<span className="tabular">{title.length} caractères</span>}
        >
          <div className="flex gap-2">
            <Input id="l-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Button size="icon" variant="secondary" aria-label="Copier le titre" onClick={() => copy(title, "Titre")}>
              <Copy />
            </Button>
          </div>
        </Field>
        <Field label="Description" htmlFor="l-desc">
          <Textarea id="l-desc" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Points clés" htmlFor="l-feat" hint="Un par ligne. Seulement ce que vous pouvez vérifier.">
            <Textarea id="l-feat" rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} />
          </Field>
          <Field label="Contenu du colis" htmlFor="l-inc" hint="Un élément par ligne.">
            <Textarea id="l-inc" rows={4} value={included} onChange={(e) => setIncluded(e.target.value)} />
          </Field>
          <Field label="Dimensions" htmlFor="l-dim">
            <Input id="l-dim" value={dimensions} onChange={(e) => setDimensions(e.target.value)} />
          </Field>
          <Field label="Mots-clés" htmlFor="l-kw" hint="Séparés par des virgules.">
            <Input id="l-kw" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <span className="text-sm text-muted">
            Prix affiché : {price !== null ? <span className="tabular font-medium text-text">{formatCents(price)}</span> : <Badge tone="warning">à définir</Badge>}
          </span>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => copy(description, "Description")}>
              <Copy />
              Description
            </Button>
            <Button size="sm" variant="secondary" onClick={() => copy(full, "Annonce complète")}>
              <Copy />
              Annonce complète
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
