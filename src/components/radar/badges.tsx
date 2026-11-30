import { Badge } from "@/components/ui/badge";
import type { InfoStatus, PriceStatus, RadarDecision, RadarVerdict } from "@/lib/data/types";

const VERDICT: Record<RadarVerdict, { label: string; tone: "positive" | "warning" | "negative" }> = {
  recommande: { label: "Recommandé", tone: "positive" },
  a_tester: { label: "À tester", tone: "warning" },
  deconseille: { label: "Déconseillé", tone: "negative" },
};
const DECISION: Record<RadarDecision, string> = { a_etudier: "À étudier", retenu: "Retenu", ecarte: "Écarté" };

export function VerdictBadge({ verdict }: { verdict: RadarVerdict }) {
  const v = VERDICT[verdict];
  return <Badge tone={v.tone}>{v.label}</Badge>;
}

export function DecisionBadge({ decision }: { decision: RadarDecision }) {
  if (decision === "a_etudier") return null;
  return <Badge tone={decision === "retenu" ? "accent" : "neutral"}>{DECISION[decision]}</Badge>;
}

export function PriceStatusBadge({ status }: { status: PriceStatus | "inconnu" }) {
  if (status === "consulte") return <Badge tone="positive">Consulté</Badge>;
  if (status === "estime") return <Badge tone="warning">Estimé</Badge>;
  return <Badge tone="negative">Inconnu</Badge>;
}

export function InfoStatusBadge({ status }: { status: InfoStatus }) {
  return status === "confirme" ? <Badge tone="positive">Confirmé</Badge> : <Badge tone="warning">Non vérifié</Badge>;
}

export const VERDICT_LABELS = Object.fromEntries(Object.entries(VERDICT).map(([k, v]) => [k, v.label])) as Record<
  RadarVerdict,
  string
>;
export { DECISION as DECISION_LABELS };
