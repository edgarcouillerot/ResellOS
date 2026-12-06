import type { ResearchBatch } from "@/lib/data/types";
import { BATCH_2026_11_30 } from "./2026-11-30-agent";
import { BATCH_2026_12_06 } from "./2026-12-06-planifie";

/** Lots de recherche produits par l'agent, du plus récent au plus ancien. */
export const RESEARCH_BATCHES: ResearchBatch[] = [BATCH_2026_12_06, BATCH_2026_11_30];
