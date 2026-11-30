import { Badge } from "@/components/ui/badge";
import { PRODUCT_STATUS_LABELS } from "@/lib/data/labels";
import type { ProductStatus } from "@/lib/data/types";

const TONE: Record<ProductStatus, "neutral" | "accent" | "positive" | "warning"> = {
  idee: "neutral",
  a_tester: "warning",
  commande: "accent",
  en_stock: "accent",
  en_vente: "positive",
  vendu: "positive",
  archive: "neutral",
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  return <Badge tone={TONE[status]}>{PRODUCT_STATUS_LABELS[status]}</Badge>;
}
