import { Suspense } from "react";
import { ExpensesView } from "./view";

export const metadata = { title: "Dépenses" };

export default function Page() {
  return (
    <Suspense>
      <ExpensesView />
    </Suspense>
  );
}
