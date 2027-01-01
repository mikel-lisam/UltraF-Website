/**
 * Fetches the UltraF-API framework source at the ref pinned in ultraf.lock
 * (or ULTRAF_FRAMEWORK_REF) and extracts it into .cache/. Only docs/ and
 * examples/ are read later by build-content.ts. A completed extraction is
 * cached by ref, so re-runs at the same ref make no network calls.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const exec = promisify(execFile);
const root = path.resolve(__dirname, "..");
const lock = JSON.parse(readFileSync(path.join(root, "ultraf.lock"), "utf8")) as {
  repo: string;
  ref: string;
  version: string;
};

const ref = (process.env.ULTRAF_FRAMEWORK_REF || lock.ref).trim();
if (!/^[A-Za-z0-9._/-]{4,100}$/.test(ref)) {
  throw new Error(`Invalid framework ref: ${JSON.stringify(ref)}`);
}
if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(lock.repo)) {
  throw new Error(`Invalid framework repo in ultraf.lock: ${lock.repo}`);
}

const cacheRoot = path.join(root, ".cache");
const target = path.join(cacheRoot, `ultraf-${ref.replace(/\//g, "_")}`);
const marker = path.join(target, ".complete");

async function main() {
  if (existsSync(marker)) {
    console.log(`[content] framework ${ref} already extracted at ${path.relative(root, target)}`);
    return;
  }

  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });

  const url = `https://codeload.github.com/${lock.repo}/tar.gz/${ref}`;
  console.log(`[content] downloading ${lock.repo}@${ref}`);
  // curl uses the system CA store (works behind corporate TLS inspection and on Vercel build images).
  const archive = path.join(cacheRoot, `ultraf-${ref.replace(/\//g, "_")}.tar.gz`);
  mkdirSync(cacheRoot, { recursive: true });
  await exec("curl", ["-fsSL", "--retry", "3", "-o", archive, url]);
  await exec("tar", ["-xzf", archive, "--strip-components=1", "-C", target]);
  rmSync(archive, { force: true });

  for (const required of ["docs", "examples"]) {
    if (!existsSync(path.join(target, required))) {
      throw new Error(`Framework archive is missing ${required}/ at ${ref}`);
    }
  }
  writeFileSync(marker, new Date().toISOString());
  console.log(`[content] extracted to ${path.relative(root, target)}`);
}

main().catch((err) => {
  console.error(`[content] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
