"use client";

import { ArrowLeft, ExternalLink, History } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useRadarItems, useResearchRuns } from "@/lib/data/hooks";
import type { ResearchRun, SourceCheck } from "@/lib/data/types";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" });
const TRIGGER: Record<ResearchRun["trigger"], string> = { agent: "Agent", manuel: "Manuel", planifie: "Planifiée" };
const STATUS: Record<ResearchRun["status"], { label: string; tone: "positive" | "warning" | "negative" | "neutral" }> = {
  termine: { label: "Terminée", tone: "positive" },
  partiel: { label: "Partielle", tone: "warning" },
  echec: { label: "Échec", tone: "negative" },
  en_cours: { label: "En cours", tone: "neutral" },
};
const RESULT: Record<SourceCheck["result"], { label: string; tone: "positive" | "warning" | "negative" }> = {
  lu: { label: "Lu", tone: "positive" },
  partiel: { label: "Partiel", tone: "warning" },
  bloque: { label: "Bloqué", tone: "negative" },
};

export function ResearchHistory() {
  const runs = useResearchRuns();
  const items = useRadarItems();

  return (
    <>
      <Link href="/radar" className="mb-3 inline-flex w-fit items-center gap-1 text-sm text-muted hover:text-text">
        <ArrowLeft className="size-4" />
        Product Radar
      </Link>
      <PageHeader
        eyebrow="Product Radar" title="Historique des recherches"
        description="Chaque recherche garde son périmètre, les sources consultées ou bloquées et ses limites."
      />
      {runs.error ? <ErrorState error={runs.error} /> : null}
      {runs.isLoading ? (
        <Skeleton className="h-48" />
      ) : !runs.data?.length ? (
        <Card>
          <EmptyState icon={<History />} title="Aucune recherche enregistrée" description="Ajoutez une recherche prête depuis le Product Radar." />
        </Card>
      ) : (
        <ol className="flex flex-col gap-4">
          {runs.data.map((run) => {
            const count = items.data?.filter((i) => i.run_id === run.id).length ?? 0;
            const blocked = run.sources_checked.filter((s) => s.result === "bloque").length;
            return (
              <li key={run.id}>
                <Card>
                  <CardHeader
                    title={run.title}
                    description={`${DATE.format(new Date(run.started_at))} · ${TRIGGER[run.trigger]} · ${count} fiche${count > 1 ? "s" : ""}`}
                    action={<Badge tone={STATUS[run.status].tone}>{STATUS[run.status].label}</Badge>}
                  />
                  <CardBody className="flex flex-col gap-4 text-sm">
                    {run.scope ? (
                      <p>
                        <span className="font-medium">Périmètre : </span>
                        <span className="text-muted">{run.scope}</span>
                      </p>
                    ) : null}
                    {run.summary ? <p className="whitespace-pre-line leading-relaxed">{run.summary}</p> : null}
                    {run.limitations.length ? (
                      <div>
                        <p className="text-xs font-medium text-muted">Limites de cette recherche</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                          {run.limitations.map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <details className="group">
                      <summary className="cursor-pointer text-xs font-medium text-muted hover:text-text">
                        {run.sources_checked.length} sources vérifiées, dont {blocked} inaccessible{blocked > 1 ? "s" : ""}
                      </summary>
                      <ul className="mt-2 flex flex-col divide-y divide-border">
                        {run.sources_checked.map((s) => (
                          <li key={s.url + s.label} className="flex flex-col gap-0.5 py-2">
                            <div className="flex items-center justify-between gap-3">
                              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 hover:underline">
                                <span className="truncate">{s.label}</span>
                                <ExternalLink className="size-3 shrink-0 text-faint" />
                              </a>
                              <Badge tone={RESULT[s.result].tone}>{RESULT[s.result].label}</Badge>
                            </div>
                            {s.note ? <p className="text-xs text-muted">{s.note}</p> : null}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
