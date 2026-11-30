"use client";

import { Command } from "cmdk";
import { Dialog as D } from "radix-ui";
import { Moon, Package, Plus, Receipt, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useDeferredValue, useEffect, useState } from "react";
import { useProducts } from "@/lib/data/hooks";
import { PRODUCT_STATUS_LABELS } from "@/lib/data/labels";
import { NAV_ITEMS } from "./nav";

/** Recherche globale (⌘K). Pas d'animation : outil utilisé des dizaines de fois par jour. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const products = useProducts({ search: deferred.length >= 2 ? deferred : undefined, status: "actifs" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-[#0a1411]/40 backdrop-blur-sm" />
        <D.Content className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-surface shadow-lg outline-none">
          <D.Title className="sr-only">Recherche globale</D.Title>
          <D.Description className="sr-only">Rechercher un produit, une page ou une action</D.Description>
          <Command shouldFilter={false} label="Recherche globale" className="flex flex-col">
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Rechercher un produit, une page, une action…"
              className="h-14 border-b border-border bg-transparent px-5 text-[15px] text-text outline-none placeholder:text-faint"
            />
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
              <Command.Empty className="px-3 py-6 text-center text-sm text-muted">Aucun résultat.</Command.Empty>
              {(products.data?.length ?? 0) > 0 && deferred.length >= 2 ? (
                <Command.Group heading="Produits" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
                  {products.data!.slice(0, 8).map((p) => (
                    <Item key={p.id} onSelect={() => go(`/catalogue/${p.id}`)}>
                      <Package />
                      <span className="flex-1 truncate">{p.title}</span>
                      <span className="text-xs text-faint">{PRODUCT_STATUS_LABELS[p.status]}</span>
                    </Item>
                  ))}
                </Command.Group>
              ) : null}
              <Command.Group heading="Pages" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
                {NAV_ITEMS.filter((n) =>
                  `${n.label} ${n.keywords ?? ""}`.toLowerCase().includes(deferred.toLowerCase()),
                ).map((n) => (
                  <Item key={n.href} onSelect={() => go(n.href)}>
                    <n.icon />
                    {n.label}
                  </Item>
                ))}
              </Command.Group>
              <Command.Group heading="Actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
                {[
                  { label: "Nouveau produit", href: "/catalogue/nouveau", icon: <Plus /> },
                  { label: "Nouvelle dépense", href: "/depenses?nouvelle=1", icon: <Receipt /> },
                ]
                  .filter((a) => a.label.toLowerCase().includes(deferred.toLowerCase()))
                  .map((a) => (
                    <Item key={a.href} onSelect={() => go(a.href)}>
                      {a.icon}
                      {a.label}
                    </Item>
                  ))}
                {"thème sombre clair".includes(deferred.toLowerCase()) || deferred === "" ? (
                  <Item
                    onSelect={() => {
                      setTheme(resolvedTheme === "dark" ? "light" : "dark");
                      onOpenChange(false);
                    }}
                  >
                    {resolvedTheme === "dark" ? <Sun /> : <Moon />}
                    {resolvedTheme === "dark" ? "Passer au thème clair" : "Passer au thème sombre"}
                  </Item>
                ) : null}
              </Command.Group>
            </Command.List>
          </Command>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

function Item({ children, onSelect }: { children: React.ReactNode; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-text data-[selected=true]:bg-surface-hover [&_svg]:size-4 [&_svg]:text-muted"
    >
      {children}
    </Command.Item>
  );
}
