"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Types out the source, then swaps in the build-time highlighted HTML.
 * With reduced motion the highlighted code is shown immediately.
 */
export function TypewriterCode({ code, html, speed = 14 }: { code: string; html: string; speed?: number }) {
  const reduced = useReducedMotion();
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
    <pre className="min-w-0 whitespace-pre-wrap p-4 font-mono text-[0.8rem] leading-relaxed text-fg sm:text-sm" aria-label="Example application source, typing">
      {code.slice(0, count)}
      <span className="caret" aria-hidden="true" />
    </pre>
  );
}
