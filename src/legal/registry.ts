import snapshot from "./generated/snapshot.json";
import type { LegalChunk, LegalSource } from "./types";

/** Captured, versioned official source records. Built by scripts/build-legal-snapshot.mjs. */
export const REGISTER_VERSION: string = snapshot.registerVersion;
export const SOURCES = snapshot.sources as LegalSource[];
export const CHUNKS = snapshot.chunks as LegalChunk[];

const sourceById = new Map(SOURCES.map((s) => [s.id, s]));
const chunkById = new Map(CHUNKS.map((c) => [c.id, c]));

export const getSource = (id: string) => sourceById.get(id);
export const getChunk = (id: string) => chunkById.get(id);

/**
 * Sources that may power answers. "pending_counsel_review" sources may be used
 * only while preview mode is on, and answers built on them are labelled as not
 * yet lawyer-reviewed. Set FAIRCHANCE_STRICT_REVIEW=true to require approval.
 */
export function isUsableSource(source: LegalSource | undefined, strict = isStrictReview()): boolean {
  if (!source) return false;
  if (source.reviewStatus === "approved") return true;
  if (source.reviewStatus === "pending_counsel_review") return !strict;
  return false;
}

export function isStrictReview(): boolean {
  return typeof process !== "undefined" && process.env.FAIRCHANCE_STRICT_REVIEW === "true";
}

export const SOURCE_TYPE_LABEL: Record<LegalSource["sourceType"], string> = {
  statute: "Statute",
  regulation: "Regulation",
  official_guidance: "Official guidance",
  secondary: "Secondary explanation",
};
