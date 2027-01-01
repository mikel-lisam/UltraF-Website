"use client";

import { useEffect, useState } from "react";
import { useStableReducedMotion } from "@/lib/motion";

/**
 * Types out the source inside a fixed-size box. The box is sized by the final
 * highlighted HTML (rendered invisibly), so the panel never grows or shrinks as
 * characters appear. With reduced motion the highlighted code is shown immediately.
 */
export function TypewriterCode({ code, html, speed = 14 }: { code: string; html: string; speed?: number }) {
  // useStableReducedMotion is false until mount, so the first render matches the server HTML.
  const reduced = useStableReducedMotion();
  const [count, setCount] = useState(0);
  const done = reduced || count >= code.length;

  useEffect(() => {
    if (reduced || count >= code.length) return;
    const id = window.setTimeout(() => setCount((c) => c + 1), speed);
    return () => window.clearTimeout(id);
  }, [count, code.length, reduced, speed]);

  if (done) {
    return (
      <div
        className="code-numbered min-w-0 text-[0.8rem] sm:text-sm"
        dangerouslySetInnerHTML={{ __html: html }}
        aria-label="Example application source"
      />
    );
  }

  return (
    <div className="relative min-w-0 text-[0.8rem] sm:text-sm">
      {/* Invisible layout copy: fixes the box to the final size from the first frame. */}
      <div
        className="code-numbered invisible min-w-0"
        dangerouslySetInnerHTML={{ __html: html }}
        aria-hidden="true"
      />
      <pre
        className="absolute inset-0 m-0 overflow-hidden whitespace-pre p-4 font-mono leading-relaxed text-fg"
        aria-label="Example application source, typing"
      >
        {code.slice(0, count)}
        <span className="caret" aria-hidden="true" />
      </pre>
    </div>
  );
}
