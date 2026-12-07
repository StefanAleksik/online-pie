import { useEffect, useReducer } from "react";
import { ceremonyReducer } from "../domain/ceremony";
import { deserialize, STORAGE_KEY, serialize } from "../domain/persistence";
import { storage } from "./storage";

/** The ceremony reducer, restored from and saved to localStorage so a reload resumes it. */
export function usePersistentCeremony() {
  const [state, dispatch] = useReducer(ceremonyReducer, null, () =>
    deserialize(storage.get(STORAGE_KEY)),
  );
  useEffect(() => storage.set(STORAGE_KEY, serialize(state)), [state]);
  return [state, dispatch] as const;
}
