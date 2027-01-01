import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { PlaygroundClient } from "@/components/playground/PlaygroundClient";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write an UltraF-API app in the browser and call it live.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Live playground"
        title="Run UltraF-API in your browser"
        description="Edit main.py, choose a request and press run. Your code executes on the server in an isolated process with the real framework."
      />
      <PlaygroundClient />
    </div>
  );
}
