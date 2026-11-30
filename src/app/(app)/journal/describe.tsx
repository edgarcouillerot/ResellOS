import type { AuditEntry, Member } from "@/lib/data/types";
import { TABLE_LABELS_ARTICLE } from "@/lib/data/labels";

const TIME = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });
const VERB = { INSERT: "a ajouté", UPDATE: "a modifié", DELETE: "a supprimé" } as const;

function labelOf(row: Record<string, unknown> | null): string | null {
  if (!row) return null;
  for (const k of ["title", "name", "display_name", "description"]) {
    if (typeof row[k] === "string" && row[k]) return row[k] as string;
  }
  return null;
}

export function describeAudit(a: AuditEntry, members: Member[]) {
  const who = members.find((m) => m.id === a.actor)?.display_name ?? "Système";
  const what = TABLE_LABELS_ARTICLE[a.table_name] ?? a.table_name;
  const name = labelOf(a.after) ?? labelOf(a.before);
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
      <span>
        <span className="font-medium">{who}</span> {VERB[a.action]} {what}
        {name ? <span className="text-muted"> « {name} »</span> : null}
      </span>
      <time className="text-xs text-faint tabular" dateTime={a.at}>
        {TIME.format(new Date(a.at))}
      </time>
    </span>
  );
}

export function changedFields(a: AuditEntry): string[] {
  if (a.action !== "UPDATE" || !a.before || !a.after) return [];
  const ignore = new Set(["updated_at", "search"]);
  return Object.keys(a.after).filter(
    (k) => !ignore.has(k) && JSON.stringify(a.before![k]) !== JSON.stringify(a.after![k]),
  );
}
