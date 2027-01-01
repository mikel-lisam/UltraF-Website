import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const subscribeNoop = () => () => {};

/** False on the server and during hydration, true once the client has mounted. */
export function useHasMounted(): boolean {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

/**
 * Reduced-motion preference that is safe to use during render. The server and the
 * first client render both report "not reduced", so hydration always matches the
 * server HTML; the real preference applies immediately after mount.
 */
export function useStableReducedMotion(): boolean {
  const mounted = useHasMounted();
  const reduced = useReducedMotion();
  return mounted && reduced === true;
}
