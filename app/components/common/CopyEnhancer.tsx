"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { copyText } from "./copy";

/**
 * Wraps build-time HTML and adds a copy chip to every code block.
 * The HTML itself is trusted build output. The chips are plain DOM buttons added after mount,
 * so no React roots are created inside the effect (separate roots raced React's render under Strict Mode).
 */
export function CopyEnhancer({ html, className, children }: { html: string; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const added: Array<{ button: HTMLButtonElement; handler: () => void }> = [];

    container.querySelectorAll<HTMLPreElement>("pre").forEach((pre) => {
      // Capture the code text before the chip is added to the <pre>.
      const text = (pre.textContent ?? "").replace(/\n$/, "");
      const button = document.createElement("button");
      button.type = "button";
      button.className =
        "chip absolute right-3 top-3 z-10 min-h-8 min-w-8 cursor-pointer transition-colors hover:text-fg focus-visible:text-fg";
      button.setAttribute("aria-label", "Copy code to clipboard");
      button.textContent = "copy";
      const handler = async () => {
        const ok = await copyText(text);
        button.textContent = ok ? "copied" : "failed";
        button.classList.toggle("text-success", ok);
        button.classList.toggle("text-danger", !ok);
        button.setAttribute("aria-label", ok ? "Copied to clipboard" : "Copy failed");
        window.setTimeout(() => {
          button.textContent = "copy";
          button.classList.remove("text-success", "text-danger");
          button.setAttribute("aria-label", "Copy code to clipboard");
        }, 1800);
      };
      button.addEventListener("click", handler);
      pre.appendChild(button);
      added.push({ button, handler });
    });

    return () => {
      added.forEach(({ button, handler }) => {
        button.removeEventListener("click", handler);
        button.remove();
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
