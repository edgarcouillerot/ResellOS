"use client";

import { useChannels, useSettings } from "./hooks";

/** Réglages + canal de vente cible (Vinted Pro par défaut) pour les calculs de prix. */
export function usePricingContext() {
  const settings = useSettings();
  const channels = useChannels();
  const active = channels.data?.filter((c) => c.active) ?? [];
  const channel = active.find((c) => /vinted/i.test(c.name)) ?? active[0] ?? null;
  return {
    settings: settings.data,
    channel,
    isLoading: settings.isLoading || channels.isLoading,
    error: settings.error ?? channels.error,
  };
}
