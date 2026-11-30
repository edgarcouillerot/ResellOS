import { Suspense } from "react";
import { SuppliersView } from "./view";

export const metadata = { title: "Fournisseurs" };

export default function Page() {
  return (
    <Suspense>
      <SuppliersView />
    </Suspense>
  );
}
