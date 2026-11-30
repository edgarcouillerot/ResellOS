import { Suspense } from "react";
import { ResearchHistory } from "./view";

export const metadata = { title: "Historique des recherches" };

export default function Page() {
  return (
    <Suspense>
      <ResearchHistory />
    </Suspense>
  );
}
