import { Suspense } from "react";
import { RadarView } from "./view";

export const metadata = { title: "Product Radar" };

export default function Page() {
  return (
    <Suspense>
      <RadarView />
    </Suspense>
  );
}
