"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useMounted } from "@/lib/use-mounted";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { Field, Input, MoneyInput, PercentInput, Select, Textarea } from "@/components/ui/field";
import { ErrorState, Skeleton } from "@/components/ui/states";
import {
  useChannels,
  useCreateChannel,
  useCurrentMember,
  useDeleteChannel,
  useMembers,
  useSettings,
  useUpdateChannel,
  useUpdateMember,
  useUpdateSettings,
} from "@/lib/data/hooks";
import { bpToPercentInput, percentToBp } from "@/lib/data/schemas";
import type { Channel, Member, WorkspaceSettings } from "@/lib/data/types";
import { centsToInput, eurosToCents, formatBp } from "@/lib/money";

function toastError(e: unknown) {
  toast.error(e instanceof Error ? e.message : "Erreur");
}

export function SettingsView() {
  return (
    <>
      <PageHeader eyebrow="Équipe" title="Paramètres" />
      <div className="flex max-w-3xl flex-col gap-4">
        <AccountCard />
        <AppearanceCard />
        <PartnersCard />
        <BusinessCard />
        <ChannelsCard />
      </div>
    </>
  );
}

function AccountCard() {
  const { member } = useCurrentMember();
  if (!member) return <Skeleton className="h-32 w-full" />;
  return <AccountForm key={member.display_name} member={member} />;
}

function AccountForm({ member }: { member: Member }) {
  const update = useUpdateMember();
  const [name, setName] = useState(member.display_name);
  return (
    <Card>
      <CardHeader title="Mon compte" description={member.role === "admin" ? "Administrateur" : "Associé"} />
      <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label="Nom affiché" htmlFor="me-name" className="flex-1">
          <Input id="me-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Button
          disabled={!name.trim() || name.trim() === member.display_name}
          onClick={() =>
            update.mutateAsync({ id: member.id, patch: { display_name: name.trim() } }).then(() => toast.success("Nom modifié"), toastError)
          }
        >
          Enregistrer
        </Button>
      </CardBody>
    </Card>
  );
}

function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  return (
    <Card>
      <CardHeader title="Apparence" description="Propre à cet appareil" />
      <CardBody>
        <Field label="Thème" htmlFor="theme">
          <Select id="theme" value={mounted ? theme : "light"} onChange={(e) => setTheme(e.target.value)} className="sm:w-60">
            <option value="light">Ivoire (clair)</option>
            <option value="dark">Nuit émeraude (sombre)</option>
            <option value="system">Automatique (système)</option>
          </Select>
        </Field>
      </CardBody>
    </Card>
  );
}

function PartnersCard() {
  const members = useMembers();
  if (members.error) return <ErrorState error={members.error} />;
  if (!members.data) return <Skeleton className="h-32 w-full" />;
  const signature = members.data.map((m) => `${m.id}:${m.share_bp}:${m.active}`).join("|");
  return <PartnersForm key={signature} members={members.data} />;
}

function PartnersForm({ members }: { members: Member[] }) {
  const { isAdmin } = useCurrentMember();
  const update = useUpdateMember();
  const active = members.filter((m) => m.active);
  const [shares, setShares] = useState<Record<string, string>>(() =>
    Object.fromEntries(active.map((m) => [m.id, bpToPercentInput(m.share_bp)])),
  );
  const totalBp = Object.values(shares).reduce((s, v) => s + percentToBp(v || "0"), 0);
  const dirty = active.some((m) => percentToBp(shares[m.id] || "0") !== m.share_bp);

  return (
    <Card>
      <CardHeader title="Associés" description="Répartition des bénéfices et des dépenses. Modifiable par l'administrateur." />
      <CardBody className="flex flex-col gap-3">
        {active.map((m) => (
          <div key={m.id} className="flex items-end gap-3">
            <div className="flex-1">
              <p className="text-sm font-medium">{m.display_name}</p>
              <p className="text-xs text-muted">{m.role === "admin" ? "Administrateur" : "Associé"}</p>
            </div>
            <Field label="Part" htmlFor={`share-${m.id}`} className="w-28">
              <PercentInput
                id={`share-${m.id}`}
                value={shares[m.id] ?? ""}
                disabled={!isAdmin}
                onChange={(e) => setShares((s) => ({ ...s, [m.id]: e.target.value }))}
              />
            </Field>
          </div>
        ))}
        {members.some((m) => !m.active) ? (
          <p className="text-xs text-muted">
            {members.filter((m) => !m.active).length} compte(s) inactif(s) sans accès (limite de deux associés).
          </p>
        ) : null}
        {isAdmin ? (
          <div className="flex items-center justify-between gap-3">
            <p className={totalBp === 10_000 ? "text-xs text-muted" : "text-xs text-negative"}>Total : {formatBp(totalBp)} (doit faire 100 %)</p>
            <Button
              disabled={!dirty || totalBp !== 10_000}
              onClick={async () => {
                try {
                  for (const m of active) {
                    const bp = percentToBp(shares[m.id] || "0");
                    if (bp !== m.share_bp) await update.mutateAsync({ id: m.id, patch: { share_bp: bp } });
                  }
                  toast.success("Répartition enregistrée");
                } catch (e) {
                  toastError(e);
                }
              }}
            >
              Enregistrer la répartition
            </Button>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}

type BusinessFormValues = Record<
  "vat_rate" | "social_rate" | "customs" | "packaging" | "return_rate" | "return_cost" | "m1" | "m2" | "m3" | "budget",
  string
> & { vat_regime: WorkspaceSettings["vat_regime"] };

function toBusinessForm(s: WorkspaceSettings): BusinessFormValues {
  return {
    vat_regime: s.vat_regime,
    vat_rate: bpToPercentInput(s.vat_rate_bp),
    social_rate: bpToPercentInput(s.social_rate_bp),
    customs: centsToInput(s.default_customs_duty_cents),
    packaging: centsToInput(s.default_packaging_cents),
    return_rate: bpToPercentInput(s.default_return_rate_bp),
    return_cost: centsToInput(s.default_return_cost_cents),
    m1: bpToPercentInput(s.target_margin_competitif_bp),
    m2: bpToPercentInput(s.target_margin_standard_bp),
    m3: bpToPercentInput(s.target_margin_superieur_bp),
    budget: centsToInput(s.commercial_budget_cents),
  };
}

function BusinessCard() {
  const settings = useSettings();
  if (settings.error) return <ErrorState error={settings.error} />;
  if (!settings.data) return <Skeleton className="h-64 w-full" />;
  return <BusinessForm key={settings.data.updated_at} settings={settings.data} />;
}

function BusinessForm({ settings }: { settings: WorkspaceSettings }) {
  const { isAdmin } = useCurrentMember();
  const update = useUpdateSettings();
  const [f, setF] = useState<BusinessFormValues>(() => toBusinessForm(settings));
  const set = (k: keyof BusinessFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  const save = async () => {
    try {
      await update.mutateAsync({
        vat_regime: f.vat_regime,
        vat_rate_bp: percentToBp(f.vat_rate),
        social_rate_bp: percentToBp(f.social_rate),
        default_customs_duty_cents: eurosToCents(f.customs),
        default_packaging_cents: eurosToCents(f.packaging),
        default_return_rate_bp: percentToBp(f.return_rate),
        default_return_cost_cents: eurosToCents(f.return_cost),
        target_margin_competitif_bp: percentToBp(f.m1),
        target_margin_standard_bp: percentToBp(f.m2),
        target_margin_superieur_bp: percentToBp(f.m3),
        commercial_budget_cents: eurosToCents(f.budget),
      });
      toast.success("Réglages enregistrés");
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Fiscalité et valeurs par défaut"
        description={isAdmin ? "Utilisées par tous les calculs de rentabilité." : "Lecture seule : modifiable par l'administrateur."}
      />
      <CardBody>
        <fieldset disabled={!isAdmin} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Régime de TVA" htmlFor="b-vatreg">
            <Select id="b-vatreg" value={f.vat_regime} onChange={set("vat_regime")}>
              <option value="franchise">Franchise en base</option>
              <option value="assujetti">Assujetti</option>
            </Select>
          </Field>
          <Field label="Taux de TVA" htmlFor="b-vat">
            <PercentInput id="b-vat" value={f.vat_rate} onChange={set("vat_rate")} />
          </Field>
          <Field label="Cotisations sociales" htmlFor="b-social" hint="Micro-entreprise, vente : à vérifier sur urssaf.fr">
            <PercentInput id="b-social" value={f.social_rate} onChange={set("social_rate")} />
          </Field>
          <Field label="Douane par article" htmlFor="b-customs">
            <MoneyInput id="b-customs" value={f.customs} onChange={set("customs")} />
          </Field>
          <Field label="Emballage par vente" htmlFor="b-pack">
            <MoneyInput id="b-pack" value={f.packaging} onChange={set("packaging")} />
          </Field>
          <Field label="Budget commercial" htmlFor="b-budget">
            <MoneyInput id="b-budget" value={f.budget} onChange={set("budget")} />
          </Field>
          <Field label="Taux de retour estimé" htmlFor="b-ret">
            <PercentInput id="b-ret" value={f.return_rate} onChange={set("return_rate")} />
          </Field>
          <Field label="Coût d'un retour" htmlFor="b-retcost">
            <MoneyInput id="b-retcost" value={f.return_cost} onChange={set("return_cost")} />
          </Field>
          <div className="hidden sm:block" />
          <Field label="Marge nette : compétitif" htmlFor="b-m1">
            <PercentInput id="b-m1" value={f.m1} onChange={set("m1")} />
          </Field>
          <Field label="Marge nette : standard" htmlFor="b-m2">
            <PercentInput id="b-m2" value={f.m2} onChange={set("m2")} />
          </Field>
          <Field label="Marge nette : supérieure" htmlFor="b-m3">
            <PercentInput id="b-m3" value={f.m3} onChange={set("m3")} />
          </Field>
        </fieldset>
        {isAdmin ? (
          <div className="mt-4 flex justify-end">
            <Button variant="primary" onClick={save} disabled={update.isPending}>
              Enregistrer les réglages
            </Button>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}

function ChannelsCard() {
  const channels = useChannels();
  const create = useCreateChannel();
  const [newName, setNewName] = useState("");
  return (
    <Card>
      <CardHeader title="Canaux de vente" description="Frais appliqués dans les calculs. Cochez « vérifiés » après contrôle sur la source officielle." />
      {channels.error ? <ErrorState error={channels.error} className="m-4" /> : null}
      <div className="divide-y divide-border">
        {channels.data?.map((c) => (
          <ChannelRow key={`${c.id}|${c.fee_bp}|${c.fee_fixed_cents}|${c.notes ?? ""}`} channel={c} />
        ))}
      </div>
      <CardBody className="flex gap-2 border-t border-border">
        <Input placeholder="Nom d'un nouveau canal" value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="Nom du canal" />
        <Button
          disabled={!newName.trim()}
          onClick={() =>
            create
              .mutateAsync({
                name: newName.trim(),
                fee_bp: 0,
                fee_fixed_cents: 0,
                buyer_pays_shipping: true,
                authentic_photos_required: true,
                fees_verified: false,
                notes: null,
                active: true,
              })
              .then(() => setNewName(""), toastError)
          }
        >
          <Plus /> Ajouter
        </Button>
      </CardBody>
    </Card>
  );
}

function ChannelRow({ channel: c }: { channel: Channel }) {
  const update = useUpdateChannel();
  const del = useDeleteChannel();
  const { isAdmin } = useCurrentMember();
  const [fee, setFee] = useState(bpToPercentInput(c.fee_bp));
  const [fixed, setFixed] = useState(centsToInput(c.fee_fixed_cents));
  const [notes, setNotes] = useState(c.notes ?? "");
  const patch = (p: Partial<Channel>) => update.mutateAsync({ id: c.id, patch: p }).then(() => toast.success("Canal modifié"), toastError);
  const dirty = fee !== bpToPercentInput(c.fee_bp) || fixed !== centsToInput(c.fee_fixed_cents) || notes !== (c.notes ?? "");

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="font-medium">{c.name}</p>
          <Badge tone={c.fees_verified ? "positive" : "warning"}>{c.fees_verified ? "Frais vérifiés" : "Frais non vérifiés"}</Badge>
        </div>
        {isAdmin ? (
          <ConfirmButton
            size="icon"
            ariaLabel={`Supprimer ${c.name}`}
            title={`Supprimer le canal ${c.name} ?`}
            description="Les produits qui le visent n'auront plus de canal défini."
            onConfirm={() => del.mutateAsync(c.id).catch(toastError)}
          >
            <Trash2 />
          </ConfirmButton>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Commission" htmlFor={`fee-${c.id}`}>
          <PercentInput id={`fee-${c.id}`} value={fee} onChange={(e) => setFee(e.target.value)} />
        </Field>
        <Field label="Frais fixes par vente" htmlFor={`fixed-${c.id}`}>
          <MoneyInput id={`fixed-${c.id}`} value={fixed} onChange={(e) => setFixed(e.target.value)} />
        </Field>
      </div>
      <Field label="Source et notes" htmlFor={`notes-${c.id}`}>
        <Textarea id={`notes-${c.id}`} rows={2} className="min-h-0" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent)]"
            checked={c.fees_verified}
            onChange={(e) => patch({ fees_verified: e.target.checked })}
          />
          Frais vérifiés
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent)]"
            checked={c.authentic_photos_required}
            onChange={(e) => patch({ authentic_photos_required: e.target.checked })}
          />
          Photos authentiques obligatoires
        </label>
        {dirty ? (
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => {
              try {
                void patch({ fee_bp: percentToBp(fee), fee_fixed_cents: eurosToCents(fixed), notes: notes.trim() || null });
              } catch (e) {
                toastError(e);
              }
            }}
          >
            Enregistrer
          </Button>
        ) : null}
      </div>
    </div>
  );
}
