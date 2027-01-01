"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";
import { FilePanel } from "@/components/glass/FilePanel";
import { cn } from "@/lib/cn";

const PRESETS: Record<string, { label: string; method: string; path: string; body: string; code: string }> = {
  hello: {
    label: "Hello",
    method: "GET",
    path: "/hello/ultraf",
    body: "",
    code: `from ultraf import Application

app = Application(title="Hello World")


@app.get("/")
def index():
    return {"message": "Hello from UltraF!"}


@app.get("/hello/{name}")
def hello(name: str):
    return {"message": f"Hello, {name}!"}
`,
  },
  model: {
    label: "Typed model",
    method: "POST",
    path: "/notes",
    body: '{"title": "Ship the playground"}',
    code: `from ultraf import Application, BaseModel, Field


class NoteCreate(BaseModel):
    title: str = Field(...)
    body: str = ""


app = Application(title="Notes")


@app.post("/notes")
async def create(request):
    note = NoteCreate.model_validate(await request.json())
    return {"id": 1, "title": note.title, "body": note.body}
`,
  },
  error: {
    label: "Error handling",
    method: "GET",
    path: "/missing",
    body: "",
    code: `from ultraf import Application, HTTPException

app = Application(title="Errors")


@app.get("/missing")
def missing():
    raise HTTPException(404, "That note does not exist")
`,
  },
};

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

interface PlaygroundResult {
  ok: boolean;
  status?: number | null;
  headers?: Record<string, string>;
  body?: unknown;
  latencyMs?: number | null;
  logs?: string;
  framework?: { name: string; version: string };
  error?: { type: string; message: string; line?: number | null } | null;
}

const inputClass =
  "w-full rounded-xl border border-line bg-bg/60 px-3 py-2 font-mono text-sm text-fg placeholder:text-muted/60 focus:border-cyan focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan";

/** Editor, request builder and response viewer for the live playground (backed by api/playground.py). */
export function PlaygroundClient() {
  const [presetId, setPresetId] = useState("hello");
  const preset = PRESETS[presetId];
  const [code, setCode] = useState(preset.code);
  const [method, setMethod] = useState(preset.method);
  const [path, setPath] = useState(preset.path);
  const [body, setBody] = useState(preset.body);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [transportError, setTransportError] = useState<string | null>(null);

  function loadPreset(id: string) {
    const next = PRESETS[id];
    setPresetId(id);
    setCode(next.code);
    setMethod(next.method);
    setPath(next.path);
    setBody(next.body);
    setResult(null);
    setTransportError(null);
  }

  async function run() {
    setRunning(true);
    setTransportError(null);
    try {
      const response = await fetch("/api/playground", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code,
          method,
          path,
          body: method === "GET" || method === "DELETE" || !body.trim() ? undefined : body,
        }),
      });
      const data = (await response.json()) as PlaygroundResult;
      setResult(data);
    } catch {
      setResult(null);
      setTransportError("The playground could not be reached. Check your connection and try again.");
    } finally {
      setRunning(false);
    }
  }

  const statusTone =
    result?.ok && result.status
      ? result.status < 400
        ? "text-success"
        : "text-warning"
      : "text-danger";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-4">
        <div role="tablist" aria-label="Examples" className="flex flex-wrap gap-2">
          {Object.entries(PRESETS).map(([id, p]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={presetId === id}
              onClick={() => loadPreset(id)}
              className={cn("glass-btn min-h-11 px-4 text-sm", presetId === id && "glass-btn--primary")}
            >
              {p.label}
            </button>
          ))}
        </div>

        <FilePanel name="main.py" variant="source">
          <label htmlFor="pg-code" className="sr-only">
            Application code
          </label>
          <textarea
            id="pg-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={18}
            className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 text-fg focus:outline-none"
          />
        </FilePanel>

        <FilePanel name="request" variant="doc">
          <div className="grid gap-3 p-4 sm:grid-cols-[8rem_1fr]">
            <div>
              <label htmlFor="pg-method" className="mb-1 block text-xs text-muted">
                Method
              </label>
              <select id="pg-method" value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass}>
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pg-path" className="mb-1 block text-xs text-muted">
                Path
              </label>
              <input id="pg-path" value={path} onChange={(e) => setPath(e.target.value)} className={inputClass} />
            </div>
            {method !== "GET" && method !== "DELETE" ? (
              <div className="sm:col-span-2">
                <label htmlFor="pg-body" className="mb-1 block text-xs text-muted">
                  JSON body
                </label>
                <textarea id="pg-body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} className={inputClass} />
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-line p-4">
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="glass-btn glass-btn--primary min-h-11 px-5 disabled:cursor-wait disabled:opacity-70"
            >
              {running ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {running ? "Running" : "Run request"}
            </button>
            <p className="text-xs text-muted">Runs in an isolated process · 4 s limit · 30 requests per minute</p>
          </div>
        </FilePanel>
      </div>

      <div className="space-y-4" aria-live="polite">
        <FilePanel name="response.json" variant="doc" bodyClassName="min-h-[28rem]">
          <div className="space-y-4 p-4">
            {transportError ? <p className="text-danger">{transportError}</p> : null}
            {!result && !transportError ? (
              <p className="text-muted">Run a request to see the live response from your app.</p>
            ) : null}
            {result ? (
              <>
                <dl className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
                  <div>
                    <dt className="text-xs text-muted">status</dt>
                    <dd className={statusTone}>{result.status ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">latency</dt>
                    <dd>{result.latencyMs != null ? `${result.latencyMs} ms` : "—"}</dd>
                  </div>
                  {result.framework ? (
                    <div>
                      <dt className="text-xs text-muted">framework</dt>
                      <dd className="text-cyan">
                        {result.framework.name} {result.framework.version}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {result.error ? (
                  <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm">
                    <p className="font-mono text-xs uppercase tracking-wider text-danger">{result.error.type}</p>
                    <p className="mt-1">
                      {result.error.message}
                      {result.error.line ? <span className="text-muted"> (line {result.error.line})</span> : null}
                    </p>
                  </div>
                ) : null}

                {result.body !== undefined && result.body !== null ? (
                  <pre className="max-h-72 overflow-auto rounded-xl bg-bg/60 p-3 font-mono text-xs leading-5">
                    {JSON.stringify(result.body, null, 2)}
                  </pre>
                ) : null}

                {result.logs ? (
                  <div>
                    <p className="mb-1 text-xs text-muted">stdout</p>
                    <pre className="max-h-40 overflow-auto rounded-xl bg-bg/60 p-3 font-mono text-xs">{result.logs}</pre>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        </FilePanel>
      </div>
    </div>
  );
}
