import { Suspense } from "react";
import { RadarDetail } from "./view";

export const metadata = { title: "Fiche radar" };

export default function Page() {
  return (
    <Suspense>
      <RadarDetail />
    </Suspense>
  );
}
