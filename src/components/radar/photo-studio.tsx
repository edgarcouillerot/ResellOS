"use client";

import { AlertTriangle, Download, ImagePlus, RefreshCw, Save, Sparkles, Star, Trash2, Wand2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { Field, Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/states";
import {
  useDeleteStudioAsset,
  useStudioAssets,
  useStudioAssetUrl,
  useUpdateStudioAsset,
  useUploadStudioAsset,
} from "@/lib/data/hooks";
import { generateDecor } from "@/lib/ai/client";
import { DECOR_LABELS, type DecorStyle } from "@/lib/ai/decor";
import { getRepository } from "@/lib/data/repository";
import type { RadarItem, StudioAsset, StudioFormat } from "@/lib/data/types";
import { compose, cutImage, loadBitmap, type CutImage } from "@/lib/studio/compose";
import { downloadBlob, slugify, zipFolder } from "@/lib/studio/export";
import { FORMAT_SIZE, missingRoles, REFERENCE_ROLES, SLOTS, type ReferenceRole, type SlotKey } from "@/lib/studio/slots";
import { cn } from "@/lib/cn";

interface Preview {
  slot: SlotKey;
  format: StudioFormat;
  blob: Blob;
  url: string;
  seed: number;
}

const ROLE_LABEL = Object.fromEntries(REFERENCE_ROLES.map((r) => [r.key, r.label])) as Record<ReferenceRole, string>;
const slotLabel = (key: string | null) => SLOTS.find((s) => s.key === key)?.label ?? key ?? "Visuel";

/** Graine aléatoire d'une variante (position, ombre de feuillage). */
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Opération impossible";
}

export function PhotoStudio({ item }: { item: RadarItem }) {
  const assets = useStudioAssets(item.id);
  const upload = useUploadStudioAsset();
  const [role, setRole] = useState<ReferenceRole>("principale");
  const [tolerance, setTolerance] = useState(36);
  const [format, setFormat] = useState<StudioFormat | "auto">("auto");
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [cutPreview, setCutPreview] = useState<{ url: string; uniformity: number } | null>(null);
  const cache = useRef(new Map<string, CutImage>());
  const [decorId, setDecorId] = useState<string>("permanent");
  const [decorStyle, setDecorStyle] = useState<DecorStyle>("lin");
  const fileInput = useRef<HTMLInputElement>(null);

  const all = assets.data ?? [];
  const refs = all.filter((a) => a.kind === "reference" && a.slot !== "decor");
  const decors = all.filter((a) => a.kind === "reference" && a.slot === "decor");
  const comps = (assets.data ?? []).filter((a) => a.kind === "composition");
  const roles = new Set(refs.map((r) => r.slot ?? "principale"));
  const features = item.characteristics.filter((c) => c.status === "confirme").map((c) => `${c.label} : ${c.value}`);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy("upload");
    try {
      for (const file of Array.from(files)) {
        if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error(`${file.name} : format accepté PNG, JPEG ou WebP`);
        if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} dépasse 10 Mo`);
        const bmp = await createImageBitmap(file);
        await upload.mutateAsync({
          input: {
            radar_item_id: item.id,
            product_id: item.product_id,
            kind: "reference",
            slot: role,
            format: null,
            width: bmp.width,
            height: bmp.height,
            note: null,
            kept: false,
          },
          blob: file,
        });
      }
      toast.success("Photo ajoutée");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function cutAll() {
    const byRole: Partial<Record<ReferenceRole, CutImage[]>> = {};
    for (const ref of refs) {
      const key = `${ref.id}:${tolerance}`;
      let cut = cache.current.get(key);
      if (!cut) {
        const url = await getRepository().studioAssetUrl(ref);
        cut = cutImage(await loadBitmap(url), tolerance, 2);
        cache.current.set(key, cut);
      }
      const r = (ref.slot ?? "principale") as ReferenceRole;
      (byRole[r] ??= []).push(cut);
    }
    return byRole;
  }

  async function newDecor() {
    setBusy("decor");
    try {
      const blob = await generateDecor(decorStyle, newSeed());
      const asset = await upload.mutateAsync({
        input: {
          radar_item_id: item.id,
          product_id: item.product_id,
          kind: "reference",
          slot: "decor",
          format: "1:1",
          width: 1024,
          height: 1024,
          note: `Décor IA : ${DECOR_LABELS[decorStyle]}`,
          kept: false,
        },
        blob,
      });
      setDecorId(asset.id);
      toast.success("Décor généré : il sera utilisé pour les prochains visuels");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function previewCut() {
    setBusy("cut");
    try {
      const byRole = await cutAll();
      const main = byRole.principale?.[0];
      if (!main) throw new Error("Ajoutez d'abord une photo « Vue principale »");
      setCutPreview({ url: main.canvas.toDataURL("image/png"), uniformity: main.result.borderUniformity });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function generate(only?: SlotKey) {
    setBusy(only ?? "all");
    try {
      const byRole = await cutAll();
      const decor = decors.find((d) => d.id === decorId);
      const background = decor ? await loadBitmap(await getRepository().studioAssetUrl(decor)) : null;
      const targets = SLOTS.filter((s) => (only ? s.key === only : true)).filter(
        (s) => missingRoles(s, new Set(Object.keys(byRole))).length === 0,
      );
      if (!targets.length) throw new Error("Aucun visuel possible avec les photos actuelles");
      const fresh: Preview[] = [];
      for (const s of targets) {
        const seed = newSeed();
        const f = format === "auto" ? s.format : format;
        const blob = await compose({ slot: s.key, format: f, refs: byRole, features, seed, background });
        fresh.push({ slot: s.key, format: f, blob, url: URL.createObjectURL(blob), seed });
      }
      setPreviews((prev) => {
        const keep = prev.filter((p) => !fresh.some((n) => n.slot === p.slot));
        prev.filter((p) => fresh.some((n) => n.slot === p.slot)).forEach((p) => URL.revokeObjectURL(p.url));
        return [...keep, ...fresh].sort((a, b) => SLOTS.findIndex((s) => s.key === a.slot) - SLOTS.findIndex((s) => s.key === b.slot));
      });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function save(p: Preview) {
    try {
      const { w, h } = FORMAT_SIZE[p.format];
      await upload.mutateAsync({
        input: {
          radar_item_id: item.id,
          product_id: item.product_id,
          kind: "composition",
          slot: p.slot,
          format: p.format,
          width: w,
          height: h,
          note: "Illustration de référence (décor recomposé)",
          kept: true,
        },
        blob: p.blob,
      });
      setPreviews((prev) => prev.filter((x) => x !== p));
      URL.revokeObjectURL(p.url);
      toast.success("Visuel enregistré et visible par votre associé");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function zipSaved() {
    setBusy("zip");
    try {
      const files = await Promise.all(
        comps.map(async (a, i) => {
          const url = await getRepository().studioAssetUrl(a);
          const blob = await (await fetch(url)).blob();
          return { path: `${String(i + 1).padStart(2, "0")}-${a.slot ?? "visuel"}-${(a.format ?? "").replace(":", "x")}.jpg`, content: blob };
        }),
      );
      const name = `${slugify(item.name)}-visuels`;
      downloadBlob(await zipFolder(name, files), `${name}.zip`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Photo Studio"
        description="Décor permanent ou généré par IA. Le produit vient toujours de vos photos réelles : l'IA ne crée que le décor vide et ne voit jamais l'article."
      />
      <CardBody className="flex flex-col gap-5">
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Type de photo" htmlFor="ref-role" className="w-48">
              <Select id="ref-role" value={role} onChange={(e) => setRole(e.target.value as ReferenceRole)}>
                {REFERENCE_ROLES.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </Field>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              id="ref-file"
              onChange={(e) => onFiles(e.target.files)}
            />
            <Button variant="secondary" onClick={() => fileInput.current?.click()} disabled={busy === "upload"}>
              <ImagePlus />
              {busy === "upload" ? "Envoi…" : "Ajouter une photo"}
            </Button>
          </div>
          <p className="text-xs text-muted">
            Utilisez vos propres photos de l&apos;article reçu, sur fond uni et contrasté. Les photos des fournisseurs ou des
            concurrents peuvent être protégées : ne les réutilisez pas dans une annonce.
          </p>
          {assets.isLoading ? (
            <Skeleton className="h-24" />
          ) : refs.length ? (
            <ul className="flex flex-wrap gap-2">
              {refs.map((r) => (
                <li key={r.id}>
                  <AssetThumb asset={r} label={ROLE_LABEL[(r.slot ?? "principale") as ReferenceRole] ?? r.slot ?? ""} size="sm" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
              Aucune photo de référence. Commencez par une « Vue principale ».
            </p>
          )}
          {decors.length ? (
            <ul className="flex flex-wrap gap-2" aria-label="Décors générés">
              {decors.map((d) => (
                <li key={d.id}>
                  <AssetThumb asset={d} label={d.note ?? "Décor IA"} size="sm" />
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-end gap-3">
            <Field label={`Détourage : tolérance ${tolerance}`} htmlFor="tol" className="w-56">
              <input
                id="tol"
                type="range"
                min={8}
                max={90}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="accent-[var(--color-accent)]"
              />
            </Field>
            <Field label="Format" htmlFor="fmt" className="w-40">
              <Select id="fmt" value={format} onChange={(e) => setFormat(e.target.value as StudioFormat | "auto")}>
                <option value="auto">Selon le visuel</option>
                <option value="1:1">1:1 carré</option>
                <option value="4:5">4:5 portrait</option>
                <option value="9:16">9:16 vertical</option>
              </Select>
            </Field>
            <Field label="Décor" htmlFor="decor" className="w-56">
              <Select id="decor" value={decorId} onChange={(e) => setDecorId(e.target.value)}>
                <option value="permanent">Décor permanent (dessiné)</option>
                {decors.map((d, i) => (
                  <option key={d.id} value={d.id}>
                    {d.note ?? "Décor IA"} n°{decors.length - i}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Style du décor IA" htmlFor="decor-style" className="w-44">
              <Select id="decor-style" value={decorStyle} onChange={(e) => setDecorStyle(e.target.value as DecorStyle)}>
                {(Object.keys(DECOR_LABELS) as DecorStyle[]).map((k) => (
                  <option key={k} value={k}>
                    {DECOR_LABELS[k]}
                  </option>
                ))}
              </Select>
            </Field>
            <Button variant="secondary" onClick={newDecor} disabled={busy !== null}>
              <Sparkles />
              {busy === "decor" ? "Génération…" : "Nouveau décor IA"}
            </Button>
            <Button variant="secondary" onClick={previewCut} disabled={!refs.length || busy !== null}>
              {busy === "cut" ? "Détourage…" : "Vérifier le détourage"}
            </Button>
            <Button variant="primary" onClick={() => generate()} disabled={!roles.has("principale") || busy !== null}>
              <Wand2 />
              {busy === "all" ? "Composition…" : "Générer les visuels"}
            </Button>
          </div>
          {cutPreview ? (
            <div className="flex items-start gap-3">
              <div className="size-28 shrink-0 overflow-hidden rounded-lg bg-[conic-gradient(#ddd_25%,#fff_0_50%,#ddd_0_75%,#fff_0)] bg-[length:16px_16px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cutPreview.url} alt="Détourage de la vue principale" className="size-full object-contain" />
              </div>
              {cutPreview.uniformity < 0.6 ? (
                <p className="flex items-start gap-2 text-sm text-warning">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  Le fond de la photo n&apos;est pas uni ({Math.round(cutPreview.uniformity * 100)} % du contour) : le détourage risque
                  d&apos;être imparfait. Reprenez la photo sur un fond uni ou ajustez la tolérance.
                </p>
              ) : (
                <p className="text-sm text-muted">
                  Fond uni détecté ({Math.round(cutPreview.uniformity * 100)} % du contour). Vérifiez que rien du produit n&apos;a
                  été retiré avant de générer.
                </p>
              )}
            </div>
          ) : null}
          <ul className="grid gap-1 text-xs text-muted sm:grid-cols-2">
            {SLOTS.map((s) => {
              const missing = missingRoles(s, roles);
              return (
                <li key={s.key} className={cn(missing.length && "text-faint")}>
                  <span className="font-medium text-text">{s.label}</span> ({s.format}) : {missing.length ? `il manque ${missing.map((m) => ROLE_LABEL[m].toLowerCase()).join(", ")}` : s.hint}
                </li>
              );
            })}
          </ul>
        </section>

        {previews.length ? (
          <section className="flex flex-col gap-3 border-t border-border pt-4">
            <h3 className="text-sm font-semibold">Aperçus non enregistrés</h3>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {previews.map((p) => (
                <li key={p.slot} className="flex flex-col gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={slotLabel(p.slot)} className="w-full rounded-lg border border-border" />
                  <p className="text-xs text-muted">
                    {slotLabel(p.slot)} · {p.format}
                  </p>
                  <div className="flex gap-1">
                    <Button size="sm" variant="primary" onClick={() => save(p)}>
                      <Save />
                      Garder
                    </Button>
                    <Button size="icon" variant="ghost" aria-label="Régénérer" onClick={() => generate(p.slot)} disabled={busy !== null}>
                      <RefreshCw />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Télécharger"
                      onClick={() => downloadBlob(p.blob, `${slugify(item.name)}-${p.slot}.jpg`)}
                    >
                      <Download />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              Visuels enregistrés <span className="tabular text-faint">{comps.length}</span>
            </h3>
            <Button size="sm" variant="secondary" onClick={zipSaved} disabled={!comps.length || busy !== null}>
              <Download />
              {busy === "zip" ? "Préparation…" : "Tout télécharger (ZIP)"}
            </Button>
          </div>
          {comps.length ? (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {comps.map((a) => (
                <li key={a.id}>
                  <AssetThumb asset={a} label={`${slotLabel(a.slot)} · ${a.format ?? ""}`} actions />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Les visuels gardés apparaissent ici, pour vous et votre associé.</p>
          )}
        </section>
      </CardBody>
    </Card>
  );
}

function AssetThumb({ asset, label, size = "md", actions }: { asset: StudioAsset; label: string; size?: "sm" | "md"; actions?: boolean }) {
  const url = useStudioAssetUrl(asset);
  const update = useUpdateStudioAsset();
  const remove = useDeleteStudioAsset();
  return (
    <div className={cn("flex flex-col gap-1.5", size === "sm" && "w-24")}>
      <div className={cn("overflow-hidden rounded-lg border border-border bg-bg-subtle", size === "sm" ? "size-24" : "w-full")}>
        {url.data ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url.data} alt={label} className={cn("w-full", size === "sm" ? "size-full object-cover" : "h-auto")} loading="lazy" />
        ) : (
          <Skeleton className="aspect-square w-full" />
        )}
      </div>
      <p className="truncate text-xs text-muted">{label}</p>
      {actions ? (
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            aria-label={asset.kept ? "Retirer des favoris" : "Mettre en favori"}
            aria-pressed={asset.kept}
            onClick={() => update.mutate({ id: asset.id, patch: { kept: !asset.kept } })}
          >
            <Star className={cn(asset.kept && "fill-current text-accent")} />
          </Button>
          {url.data ? (
            <Button size="icon" variant="ghost" asChild aria-label="Télécharger">
              <a href={url.data} download target="_blank" rel="noreferrer">
                <Download />
              </a>
            </Button>
          ) : null}
          <ConfirmButton
            size="icon"
            ariaLabel="Supprimer le visuel"
            title="Supprimer ce visuel ?"
            description="Il disparaîtra aussi pour votre associé."
            onConfirm={() => remove.mutateAsync(asset.id)}
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      ) : (
        <ConfirmButton
          size="sm"
          ariaLabel="Supprimer la photo"
          title="Supprimer cette photo de référence ?"
          description="Les visuels déjà enregistrés sont conservés."
          onConfirm={() => remove.mutateAsync(asset.id)}
        >
          <Trash2 />
          Retirer
        </ConfirmButton>
      )}
    </div>
  );
}
