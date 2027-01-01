"use client";

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyText } from "./copy";

/** Standalone copy button for React trees (not used inside build-time HTML). */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    const ok = await copyText(text);
    setStatus(ok ? "copied" : "failed");
    window.setTimeout(() => setStatus("idle"), 1800);
  }

  const Icon = status === "copied" ? Check : status === "failed" ? X : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={status === "copied" ? "Copied to clipboard" : status === "failed" ? "Copy failed" : "Copy code to clipboard"}
      className={cn("chip min-h-8 min-w-8 cursor-pointer", status === "copied" && "text-success", status === "failed" && "text-danger", className)}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span>{status === "copied" ? "copied" : status === "failed" ? "failed" : "copy"}</span>
    </button>
  );
}
