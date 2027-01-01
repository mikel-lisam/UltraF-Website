import { FilePanel } from "@/components/glass/FilePanel";

/** Terminal card showing the two commands from the hello-world example. Output mirrors the route's return value. */
export function HeroTerminal() {
  return (
    <FilePanel name="ultraf dev" variant="source" className="ml-auto max-w-md sm:-mt-2 sm:translate-x-6" bodyClassName="p-4 font-mono text-[0.8rem] leading-relaxed sm:text-sm">
      <div className="space-y-2 text-muted">
        <p>
          <span className="text-success">$</span> <span className="text-fg">ultraf dev main:app</span>
        </p>
        <p>
          <span className="text-success">$</span> <span className="text-fg">curl localhost:8000/hello/world</span>
        </p>
        <p className="break-all text-cyan">{`{"message": "Hello, world!"}`}</p>
      </div>
    </FilePanel>
  );
}
