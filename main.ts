import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Cold brew concentrate formula: at most 180 characters, and it must carry
// exact grams, a grind cue, a steep time, a dilution ratio and a pro secret.
const OPENER =
  "100g medium-roast coffee, coarse as sea salt + 800g filtered water; ";
const PUNCH =
  "stir, steep 16h, paper-filter, dilute 1:1 over ice. " +
  "Secret: don't squeeze grounds—it drags bitterness in.";

const MAX_CHARS = 180;
const REQUIRED: Array<[RegExp, string]> = [
  [/\d+g .*coffee/, "coffee grams"],
  [/\d+g .*water/, "water grams"],
  [/coarse/, "grind cue"],
  [/steep \d+h/, "steep time"],
  [/dilute \d+:\d+/, "dilution ratio"],
  [/Secret:/, "pro secret"],
];

function validate(line: string): string[] {
  const problems: string[] = [];
  if (line.trim().length === 0) problems.push("line is empty");
  if ([...line].length > MAX_CHARS)
    problems.push(`line is ${[...line].length} chars, cap is ${MAX_CHARS}`);
  if (/[\r\n]/.test(line)) problems.push("line must be a single line");
  for (const [pattern, label] of REQUIRED) {
    if (!pattern.test(line)) problems.push(`missing ${label}`);
  }
  return problems;
}

function main(): void {
  const line = OPENER + PUNCH;
  const problems = validate(line);
  if (problems.length > 0) {
    console.error("invalid entry:", problems.join("; "));
    process.exit(1);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), line, "utf8");
  console.log(`wrote ${[...line].length} chars to ${join(outDir, "entry.txt")}`);
  console.log(line);
}

main();
