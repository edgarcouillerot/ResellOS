import { Suspense } from "react";
import { CatalogueView } from "./view";

export const metadata = { title: "Catalogue" };

export default function Page() {
  return (
    <Suspense>
      <CatalogueView />
    </Suspense>
  );
}
