"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ProductForm } from "@/components/products/product-form";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { useCreateProduct } from "@/lib/data/hooks";
import type { ProductInput } from "@/lib/data/types";

export function NewProduct() {
  const router = useRouter();
  const create = useCreateProduct();
  return (
    <>
      <PageHeader title="Nouveau produit" description="Les informations de rentabilité s'ajoutent ensuite sur la fiche." />
      <Card className="max-w-3xl">
        <CardBody>
          <ProductForm
            submitLabel="Créer le produit"
            onCancel={() => router.back()}
            onSubmit={async (values) => {
              try {
                const p = await create.mutateAsync(values as ProductInput);
                toast.success("Produit créé");
                router.push(`/catalogue/${p.id}`);
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Erreur");
              }
            }}
          />
        </CardBody>
      </Card>
    </>
  );
}
