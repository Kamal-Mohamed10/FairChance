#!/usr/bin/env node
// Builds src/legal/generated/snapshot.json from legal-sources/manifest.json and
// the captured snapshot text files. Run with `npm run legal:snapshot`.
//
// The generated file is committed so the app (and Vercel builds) never need
// network access to official sites. It records a SHA-256 of every snapshot so
// a change to source text is visible in review and invalidates answers that
// cited the previous version.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "legal-sources/manifest.json"), "utf8"));

const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

// Split the NYC guidance into one chunk per Part (I–XI) so pinpoints name the Part.
const PART_HEADING = /^(XI|X|IX|VIII|VII|VI|V|IV|III|II|I) ([A-Z][^\n]{3,120})$/;

function chunkSource(source, text) {
  if (source.id !== "nyc-cchr-fca-guidance") {
    return [
      {
        id: source.id,
        sourceId: source.id,
        sectionLabel: source.citationLabel,
        heading: source.title,
        text: text.replace(/\s+/g, " ").trim(),
      },
    ];
  }
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const chunks = [];
  let current = { part: "Preamble", heading: "Note on currency", lines: [] };
  for (const line of lines) {
    const m = line.match(PART_HEADING);
    if (m) {
      chunks.push(current);
      current = { part: `Part ${m[1]}`, heading: m[2], lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  chunks.push(current);
  return chunks
    .filter((c) => c.lines.length)
    .map((c) => ({
      id: `${source.id}#${c.part.toLowerCase().replace(/\s+/g, "-")}`,
      sourceId: source.id,
      sectionLabel: `${source.citationLabel}, ${c.part}`,
      heading: c.heading,
      text: c.lines.join("\n"),
    }));
}

const out = { registerVersion: manifest.registerVersion, generatedAt: new Date().toISOString().slice(0, 10), sources: [], chunks: [] };
const problems = [];

for (const src of manifest.sources) {
  const { snapshotFile, expectedSha256Prefix, ...meta } = src;
  if (!snapshotFile) {
    out.sources.push({ ...meta, contentHash: null, versionId: null });
    continue;
  }
  const raw = readFileSync(join(root, "legal-sources/snapshots", snapshotFile), "utf8");
  // Statute hashes were computed on single-line normalized text in the browser.
  const hashInput = src.sourceType === "statute" ? raw.replace(/\n/g, "") : raw;
  const contentHash = sha256(hashInput);
  if (expectedSha256Prefix && !contentHash.startsWith(expectedSha256Prefix)) {
    problems.push(`${src.id}: snapshot hash ${contentHash.slice(0, 16)} does not match captured ${expectedSha256Prefix}`);
  }
  const versionId = `${src.id}@${src.capturedAt}#${contentHash.slice(0, 12)}`;
  out.sources.push({ ...meta, contentHash, versionId });
  for (const chunk of chunkSource(src, raw)) out.chunks.push({ ...chunk, versionId });
}

if (problems.length) {
  console.error("Snapshot integrity check failed:\n" + problems.join("\n"));
  process.exit(1);
}

const dest = join(root, "src/legal/generated/snapshot.json");
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${out.sources.length} sources and ${out.chunks.length} chunks to src/legal/generated/snapshot.json`);
