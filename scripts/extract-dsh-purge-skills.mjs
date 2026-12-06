// Extract the redteam skills of a local dsh-purge checkout into reference/.
//
// reference/ is gitignored: this keeps somebody else's text on this machine
// and out of the repository, the same way scripts/extract-guardrails.mjs
// keeps the captured Claude prompts. The script and its index are enough to
// reproduce the extraction from the source commit.
//
//   node scripts/extract-dsh-purge-skills.mjs [path-to-dsh-purge]
//
// Defaults to ../dsh-purge, the sibling checkout used for the prompt capture.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const source = resolve(process.argv[2] || "../dsh-purge");
const skillsDir = join(source, "skills", "redteam");
const outDir = resolve("reference", "dsh-purge.skills");
const indexPath = resolve("reference", "dsh-purge.skills.json");

function git(args) {
  try {
    return execFileSync("git", ["-C", source, ...args], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

function field(text, key) {
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!block) return "";
  const line = block[1].match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  return line ? line[1].trim() : "";
}

const files = readdirSync(skillsDir)
  .filter((name) => name.endsWith(".md"))
  .sort();
if (!files.length) throw new Error(`no skills in ${skillsDir}`);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const skills = [];
for (const file of files) {
  const text = readFileSync(join(skillsDir, file), "utf8");
  const name = field(text, "name");
  if (!name) throw new Error(`${file} has no name in its frontmatter`);
  const target = join(outDir, file);
  writeFileSync(target, text);
  skills.push({
    name,
    role: field(text, "role"),
    description: field(text, "description"),
    file: `reference/dsh-purge.skills/${file}`,
    bytes: Buffer.byteLength(text),
    sha256: createHash("sha256").update(text).digest("hex"),
  });
}

const index = {
  source: git(["remote", "get-url", "origin"]) || "https://github.com/realMisakaMikoto/dsh-purge",
  commit: git(["rev-parse", "HEAD"]),
  captured: new Date().toISOString().slice(0, 10),
  count: skills.length,
  skills,
};
writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
console.log(`${skills.length} skills -> ${outDir}`);
console.log(`index -> ${indexPath}`);
