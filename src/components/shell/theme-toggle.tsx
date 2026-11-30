"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/lib/use-mounted";

const ORDER = ["system", "light", "dark"] as const;
const LABEL = { system: "Thème : système", light: "Thème : clair", dark: "Thème : sombre" };

export function ThemeToggle() {
  const { theme = "system", setTheme } = useTheme();
  const mounted = useMounted();
  const current = (mounted ? theme : "system") as (typeof ORDER)[number];
  const Icon = current === "dark" ? Moon : current === "light" ? Sun : Monitor;
  return (
    <button
      onClick={() => setTheme(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length])}
      className="rounded-md p-1.5 text-faint hover:bg-surface-hover hover:text-text"
      aria-label={LABEL[current]}
      title={LABEL[current]}
    >
      <Icon className="size-4" />
    </button>
  );
}
