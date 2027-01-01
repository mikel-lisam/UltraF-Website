"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

/** Labelled light/dark toggle. Renders a neutral placeholder until mounted to avoid a hydration mismatch. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // False during SSR and hydration, true afterwards, without a setState-in-effect.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const isDark = resolvedTheme !== "light";
  const next = isDark ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={mounted ? `Switch to ${next} theme` : "Toggle colour theme"}
      aria-pressed={mounted ? isDark : undefined}
      className="glass-btn size-11 p-0"
    >
      {mounted && isDark ? <Sun className="size-4" aria-hidden="true" /> : null}
      {mounted && !isDark ? <Moon className="size-4" aria-hidden="true" /> : null}
      {!mounted ? <span className="size-4" aria-hidden="true" /> : null}
    </button>
  );
}
