"use client";

import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useAudit, useMembers } from "@/lib/data/hooks";
import { changedFields, describeAudit } from "./describe";

export function JournalView() {
  const audit = useAudit(200);
  const members = useMembers();
  return (
    <>
      <PageHeader eyebrow="Équipe" title="Journal" description="Historique des 200 dernières actions, enregistré par la base de données. Non modifiable." />
      {audit.error ? <ErrorState error={audit.error} /> : null}
      <Card>
        {!audit.data ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        ) : audit.data.length === 0 ? (
          <EmptyState title="Aucune action enregistrée" />
        ) : (
          <ul className="divide-y divide-border">
            {audit.data.map((a) => {
              const fields = changedFields(a);
              return (
                <li key={a.id} className="px-4 py-3 text-sm">
                  {describeAudit(a, members.data ?? [])}
                  {fields.length ? <p className="mt-1 text-xs text-faint">Champs : {fields.join(", ")}</p> : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
