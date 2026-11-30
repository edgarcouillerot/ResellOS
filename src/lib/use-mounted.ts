import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Vrai uniquement côté navigateur après hydratation, sans setState dans un effet. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
