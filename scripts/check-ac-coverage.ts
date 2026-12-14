#!/usr/bin/env node
/**
 * Requirements coverage check.
 *
 * Reads the acceptance criteria (ACs) from requirements/*.md and the AC tags
 * (for example @FLT-3) used in tests/**\/*.ts, then fails (exit code 1) if:
 *   1. a requirement file has no `id-prefix:` line,
 *   2. an AC does not start with its file's prefix, or an AC ID is used twice,
 *   3. a test uses a tag that matches no AC,
 *   4. a test is tagged with a retired AC,
 *   5. an active AC has no test.
 *
 * Requirement file format (see requirements/README.md):
 *
 *   id-prefix: FLT
 *   - FLT-1: "All" shows every todo.
 *   - FLT-2 (retired): This criterion was dropped.
 *
 * Usage:  node scripts/check-ac-coverage.ts [projectRoot]
 *
 * Limitation: tags are found by pattern anywhere in a test file, so a tag
 * mentioned in a comment also counts as coverage. Keep comments free of tags.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? process.cwd());
const requirementsDir = path.join(root, "requirements");
const testsDir = path.join(root, "tests");

const ID = "[A-Z][A-Z0-9]*-\\d+";
const PREFIX_LINE = /^id-prefix:\s*([A-Z][A-Z0-9]*)\s*$/m;
const AC_LINE = new RegExp(
  `^\\s*[-*]\\s+\\**(${ID})\\**\\s*(\\(retired\\))?\\s*:`,
);
const TAG = new RegExp(`@(${ID})\\b`, "g");

const errors: string[] = [];

function listFiles(dir: string, extension: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listFiles(full, extension));
    else if (entry.name.endsWith(extension)) found.push(full);
  }
  return found;
}

const rel = (file: string) => path.relative(root, file);

// 1. Read the acceptance criteria from the requirement files.
const criteria = new Map(); // id -> { file, prefix, retired }
const requirementFiles = listFiles(requirementsDir, ".md").filter(
  (file) => path.basename(file).toLowerCase() !== "scenario-registry.md",
);

if (requirementFiles.length === 0) {
  errors.push(`No requirement files found in ${rel(requirementsDir)}/`);
}

for (const file of requirementFiles) {
  const text = fs.readFileSync(file, "utf8");
  const prefixMatch = text.match(PREFIX_LINE);
  if (!prefixMatch) {
    errors.push(`${rel(file)}: missing "id-prefix: XXX" line`);
    continue;
  }
  const prefix = prefixMatch[1];
  let count = 0;

  for (const line of text.split(/\r?\n/)) {
    const match = line.match(AC_LINE);
    if (!match) continue;
    const [, id, retired] = match;
    count += 1;
    if (!id.startsWith(`${prefix}-`)) {
      errors.push(
        `${rel(file)}: ${id} does not start with the file's prefix "${prefix}-"`,
      );
    }
    if (criteria.has(id)) {
      errors.push(
        `${rel(file)}: ${id} is already defined in ${rel(criteria.get(id).file)}`,
      );
      continue;
    }
    criteria.set(id, { file, prefix, retired: Boolean(retired) });
  }

  if (count === 0) errors.push(`${rel(file)}: no acceptance criteria found`);
}

// 2. Read the AC tags used in the tests.
const testFiles = listFiles(testsDir, ".ts");
if (testFiles.length === 0)
  errors.push(`No test files found in ${rel(testsDir)}/`);

const usage = new Map(); // id -> Set of test files
for (const file of testFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const [, id] of text.matchAll(TAG)) {
    if (!usage.has(id)) usage.set(id, new Set());
    usage.get(id).add(rel(file));
  }
}

// 3. Compare the two.
for (const [id, files] of usage) {
  const where = [...files].join(", ");
  if (!criteria.has(id)) {
    errors.push(`Tag @${id} (${where}) matches no acceptance criterion`);
  } else if (criteria.get(id).retired) {
    errors.push(`Tag @${id} (${where}) refers to a retired criterion`);
  }
}

const byFeature = new Map(); // prefix -> { active, covered, missing[] }
for (const [id, info] of criteria) {
  if (info.retired) continue;
  if (!byFeature.has(info.prefix)) {
    byFeature.set(info.prefix, { active: 0, covered: 0, missing: [] });
  }
  const feature = byFeature.get(info.prefix);
  feature.active += 1;
  if (usage.has(id)) feature.covered += 1;
  else feature.missing.push(id);
}

for (const feature of byFeature.values()) {
  for (const id of feature.missing) errors.push(`${id} has no test`);
}

// 4. Report.
let active = 0;
let covered = 0;
console.log("AC coverage");
for (const [prefix, feature] of [...byFeature].sort()) {
  active += feature.active;
  covered += feature.covered;
  console.log(
    `  ${prefix.padEnd(6)} ${feature.covered}/${feature.active} covered`,
  );
}
console.log(`  ${"TOTAL".padEnd(6)} ${covered}/${active} covered\n`);

if (errors.length > 0) {
  console.error(`${errors.length} problem(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(
  "OK: every active criterion has a test and every tag has a criterion.",
);
