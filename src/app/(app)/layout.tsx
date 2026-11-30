import { Suspense } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { ServiceWorkerRegistration } from "@/components/shell/sw-register";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <AppShell>{children}</AppShell>
      <ServiceWorkerRegistration />
    </Suspense>
  );
}
