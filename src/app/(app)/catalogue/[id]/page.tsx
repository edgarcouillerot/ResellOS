import { Suspense } from "react";
import { ProductDetail } from "./view";

export const metadata = { title: "Fiche produit" };

export default function Page() {
  return (
    <Suspense>
      <ProductDetail />
    </Suspense>
  );
}
