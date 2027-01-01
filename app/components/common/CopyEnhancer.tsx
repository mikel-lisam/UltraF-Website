"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { CopyButton } from "./CopyButton";

/**
 * Wraps build-time HTML and adds a copy chip to every code block.
 * The HTML itself is trusted build output; the chips are mounted client-side.
 */
export function CopyEnhancer({ html, className, children }: { html: string; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const mounts: Array<{ root: Root; node: HTMLElement }> = [];
    container.querySelectorAll<HTMLPreElement>("pre").forEach((pre) => {
      // Capture the code text before the copy chip is added to the <pre>.
      const text = (pre.textContent ?? "").replace(/\n$/, "");
      const slot = document.createElement("div");
      slot.className = "absolute right-3 top-3 z-10";
      pre.appendChild(slot);
      const root = createRoot(slot);
      root.render(<CopyButton text={text} />);
      mounts.push({ root, node: slot });
    });
    return () => {
      mounts.forEach(({ root, node }) => {
        root.unmount();
        node.remove();
      });
    };
  }, [html]);

  return (
    <div ref={ref} className={className}>
      {children}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
