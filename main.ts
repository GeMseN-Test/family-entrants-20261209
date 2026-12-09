// Entrants entry: hand the house the list of bounties we launched.
// The program's whole job is copying BOUNTY.json into the output folder,
// byte for byte, so the grader reads exactly what the repo declares.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const besideProgram = dirname(fileURLToPath(import.meta.url));

// Prefer the mounted repo location; fall back to the folder this file
// lives in so a local run from a checkout behaves the same way.
const candidates = [join(botDir, "BOUNTY.json"), join(besideProgram, "BOUNTY.json")];
const source = candidates.find((path) => existsSync(path));

if (!source) {
  console.error("BOUNTY.json not found in", candidates.join(" or "));
  process.exit(1);
}

// Sanity-check the declaration before copying: a malformed list would
// be refused at the gate, so fail loudly here instead.
const declared = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(declared.bounties) || declared.bounties.length === 0) {
  console.error("BOUNTY.json names no bounties");
  process.exit(1);
}
for (const address of declared.bounties) {
  if (typeof address !== "string" || address.length === 0) {
    console.error("BOUNTY.json holds a non-string bounty address");
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "BOUNTY.json");
copyFileSync(source, destination);
// Output files must be world-readable for the grader to pick them up.
chmodSync(destination, 0o644);
console.log("copied BOUNTY.json to", destination);
