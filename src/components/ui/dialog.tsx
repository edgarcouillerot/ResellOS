"use client";

import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fenêtre modale. Sur téléphone, elle devient une feuille ancrée en bas
 * (plus naturelle au pouce) ; sur ordinateur, une fenêtre centrée.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-[#0a1411]/40 backdrop-blur-sm transition-opacity duration-200 ease-out data-[state=closed]:opacity-0 starting:opacity-0" />
        <D.Content
          className={cn(
            "fixed z-50 flex max-h-[92dvh] flex-col border-border bg-surface shadow-md outline-none",
            "inset-x-0 bottom-0 rounded-t-[28px] border-t pb-safe shadow-lg transition-transform duration-300 ease-drawer starting:translate-y-full data-[state=closed]:translate-y-full",
            "md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:pb-0 md:transition-[opacity,transform] md:duration-200 md:ease-out md:starting:translate-y-[-48%] md:starting:scale-[0.97] md:starting:opacity-0 md:data-[state=closed]:translate-y-[-50%] md:data-[state=closed]:opacity-0",
            className,
          )}
        >
          <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-border-strong md:hidden" aria-hidden />
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-3">
            <div>
              <D.Title className="font-display text-2xl text-text">{title}</D.Title>
              {description ? (
                <D.Description className="mt-1 text-sm text-muted">{description}</D.Description>
              ) : (
                <D.Description className="sr-only">{title}</D.Description>
              )}
            </div>
            <D.Close className="-mr-1 rounded-md p-1 text-faint hover:bg-surface-hover hover:text-text" aria-label="Fermer">
              <X className="size-4" />
            </D.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5">{children}</div>
          {footer ? (
            <div className="flex flex-col-reverse gap-2 border-t border-border px-6 py-4 md:flex-row md:justify-end">
              {footer}
            </div>
          ) : null}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
