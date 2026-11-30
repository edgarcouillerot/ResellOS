import { Suspense } from "react";
import { Simulator } from "./view";

export const metadata = { title: "Rentabilité" };

export default function Page() {
  return (
    <Suspense>
      <Simulator />
    </Suspense>
  );
}
