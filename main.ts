// Santa's excuse for delivering the wrong gift.
// One cheerful, flustered line, assembled from phrase fragments so the
// wording stays exactly as polished, then checked against the gate
// (UTF-8 text, 1-200 characters, not only white space) before writing.

import { chmodSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The excuse, in the order Santa blurts it out from the sleigh:
// a jolly greeting, the elf mishap that caused the mix-up, and the
// warm twist he lands on at the very end.
const FRAGMENTS: readonly string[] = [
  "Ho ho ho, my apologies!",
  "The elves labeled every box 'For a good kid,'",
  "and frankly, at 40,000 feet in a blizzard,",
  "you all look equally good to me.",
];

const MAX_CHARS = 200;

function buildLine(parts: readonly string[]): string {
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function checkGate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`line is ${chars} characters, gate allows 1-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    throw new Error("line is only white space");
  }
  // Round-trip through UTF-8 to be sure nothing unencodable sneaks in.
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) {
    throw new Error("line does not survive a UTF-8 round trip");
  }
}

function main(): void {
  const line = buildLine(FRAGMENTS);
  checkGate(line);

  const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  // Write beside the target, then rename over it, so a reader never
  // sees a half-written entry. The output directory itself is the
  // harness's to provide: never create, remove, or chmod it.
  const tmpPath = join(dirname(outPath), ".entry.txt.tmp");
  writeFileSync(tmpPath, line + "\n", "utf8");
  chmodSync(tmpPath, 0o644);
  renameSync(tmpPath, outPath);
}

main();
