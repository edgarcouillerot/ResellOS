"use client";

import { DATA_BACKEND } from "@/lib/supabase/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { MemoryRepository } from "./memory-repository";
import { SupabaseRepository } from "./supabase-repository";
import type { Repository } from "./types";

let repo: Repository | null = null;

export function getRepository(): Repository {
  if (!repo) {
    repo = DATA_BACKEND === "memoire" ? new MemoryRepository() : new SupabaseRepository(getSupabaseBrowserClient());
  }
  return repo;
}
