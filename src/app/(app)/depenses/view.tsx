"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Receipt, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, MoneyInput, Select } from "@/components/ui/field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import {
  useCreateExpense,
  useCurrentMember,
  useDeleteExpense,
  useExpenses,
  useMembers,
  useProducts,
} from "@/lib/data/hooks";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/data/labels";
import { expenseFormSchema, type ExpenseFormValues } from "@/lib/data/schemas";
import type { ExpenseCategory } from "@/lib/data/types";
import { eurosToCents, formatBp, formatCents } from "@/lib/money";

const DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ExpensesView() {
  const params = useSearchParams();
  const router = useRouter();
  const expenses = useExpenses();
  const members = useMembers();
  const products = useProducts();
  const del = useDeleteExpense();
  const [adding, setAdding] = useState(() => Boolean(params.get("nouvelle")));
  const [category, setCategory] = useState<ExpenseCategory | "">("");
  const [payer, setPayer] = useState("");

  useEffect(() => {
    if (params.get("nouvelle")) router.replace("/depenses", { scroll: false });
  }, [params, router]);

  const filtered = useMemo(
    () => (expenses.data ?? []).filter((e) => (!category || e.category === category) && (!payer || e.paid_by === payer)),
    [expenses.data, category, payer],
  );
  const total = (expenses.data ?? []).reduce((s, e) => s + e.amount_cents, 0);
  const active = members.data?.filter((m) => m.active) ?? [];
  const name = (id: string) => members.data?.find((m) => m.id === id)?.display_name ?? "?";

  return (
    <>
      <PageHeader
        eyebrow="Pilotage" title="Dépenses"
        description="Chaque euro avancé, par associé. Base de la répartition entre vous."
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus /> Nouvelle dépense
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-muted">Total des dépenses</p>
          <p className="tabular mt-1 text-2xl font-semibold">{formatCents(total)}</p>
        </Card>
        {active.map((m) => {
          const paid = (expenses.data ?? []).filter((e) => e.paid_by === m.id).reduce((s, e) => s + e.amount_cents, 0);
          const due = Math.round((total * m.share_bp) / 10_000);
          const balance = paid - due;
          return (
            <Card key={m.id} className="p-4">
              <p className="text-xs text-muted">
                {m.display_name} · part {formatBp(m.share_bp)}
              </p>
              <p className="tabular mt-1 text-2xl font-semibold">{formatCents(paid)}</p>
              <p className="mt-0.5 text-xs text-muted">
                {balance === 0
                  ? "À l'équilibre"
                  : balance > 0
                    ? `A avancé ${formatCents(balance)} de plus que sa part`
                    : `Doit ${formatCents(-balance)} pour atteindre sa part`}
              </p>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader
          title="Historique"
          action={
            <div className="flex gap-2">
              <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory | "")} className="h-8 w-auto text-xs" aria-label="Filtrer par catégorie">
                <option value="">Toutes catégories</option>
                {Object.entries(EXPENSE_CATEGORY_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </Select>
              <Select value={payer} onChange={(e) => setPayer(e.target.value)} className="h-8 w-auto text-xs" aria-label="Filtrer par associé">
                <option value="">Tous</option>
                {active.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.display_name}
                  </option>
                ))}
              </Select>
            </div>
          }
        />
        {expenses.error ? <ErrorState error={expenses.error} className="m-4" /> : null}
        {!expenses.data ? (
          <CardBody>
            <Skeleton className="h-24 w-full" />
          </CardBody>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Receipt />}
            title={expenses.data.length ? "Aucune dépense pour ce filtre" : "Aucune dépense"}
            description={expenses.data.length ? undefined : "Enregistrez chaque achat pour suivre le budget et la répartition."}
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((e) => {
              const product = products.data?.find((p) => p.id === e.product_id);
              return (
                <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.description}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      <span>{DATE.format(new Date(`${e.spent_on}T12:00:00`))}</span>
                      <Badge>{EXPENSE_CATEGORY_LABELS[e.category]}</Badge>
                      <span>payé par {name(e.paid_by)}</span>
                      {product ? <span className="truncate">· {product.title}</span> : null}
                    </div>
                  </div>
                  <p className="tabular text-sm font-semibold">{formatCents(e.amount_cents)}</p>
                  <ConfirmButton
                    size="icon"
                    ariaLabel="Supprimer la dépense"
                    title="Supprimer cette dépense ?"
                    description={`${e.description} · ${formatCents(e.amount_cents)}`}
                    onConfirm={async () => {
                      try {
                        await del.mutateAsync(e.id);
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : "Erreur");
                      }
                    }}
                  >
                    <Trash2 />
                  </ConfirmButton>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {adding ? <ExpenseDialog open onOpenChange={setAdding} /> : null}
    </>
  );
}

function ExpenseDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const create = useCreateExpense();
  const members = useMembers();
  const products = useProducts();
  const { member } = useCurrentMember();
  const defaults = (): ExpenseFormValues => ({
    spent_on: today(),
    amount: "",
    category: "achat_marchandise",
    description: "",
    paid_by: member?.id ?? "",
    product_id: "",
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({ resolver: zodResolver(expenseFormSchema), defaultValues: defaults() });

  const submit = handleSubmit(async (v) => {
    try {
      await create.mutateAsync({
        spent_on: v.spent_on,
        amount_cents: eurosToCents(v.amount),
        category: v.category,
        description: v.description.trim(),
        paid_by: v.paid_by,
        product_id: v.product_id || null,
        supplier_id: null,
      });
      toast.success("Dépense enregistrée");
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nouvelle dépense"
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button variant="primary" onClick={submit} disabled={isSubmitting}>
            Enregistrer
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Montant" htmlFor="exp-amount" error={errors.amount?.message}>
            <MoneyInput id="exp-amount" autoFocus aria-invalid={!!errors.amount} {...register("amount")} />
          </Field>
          <Field label="Date" htmlFor="exp-date" error={errors.spent_on?.message}>
            <Input id="exp-date" type="date" {...register("spent_on")} />
          </Field>
        </div>
        <Field label="Description" htmlFor="exp-desc" error={errors.description?.message}>
          <Input id="exp-desc" placeholder="Lot de 10 lampes, AliExpress" aria-invalid={!!errors.description} {...register("description")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Catégorie" htmlFor="exp-cat">
            <Select id="exp-cat" {...register("category")}>
              {Object.entries(EXPENSE_CATEGORY_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Payé par" htmlFor="exp-payer" error={errors.paid_by?.message}>
            <Select id="exp-payer" {...register("paid_by")}>
              <option value="">Choisir…</option>
              {members.data
                ?.filter((m) => m.active)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.display_name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <Field label="Produit lié (facultatif)" htmlFor="exp-product">
          <Select id="exp-product" {...register("product_id")}>
            <option value="">Aucun</option>
            {products.data?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </Field>
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
