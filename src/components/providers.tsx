"use client";

import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { REALTIME_TABLES } from "@/lib/data/hooks";
import { getRepository } from "@/lib/data/repository";

function RealtimeSync() {
  const qc = useQueryClient();
  useEffect(() => {
    const repo = getRepository();
    const unsubs = REALTIME_TABLES.map((t) => repo.subscribe(t, () => void qc.invalidateQueries({ queryKey: [t] })));
    return () => unsubs.forEach((u) => u());
  }, [qc]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
          mutations: { retry: 0 },
        },
      }),
  );
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={client}>
        <RealtimeSync />
        {children}
        <Toaster position="top-center" richColors={false} closeButton toastOptions={{ className: "!rounded-2xl !border-border !bg-surface !text-text !shadow-lg" }} />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
