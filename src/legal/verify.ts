import { getChunk, getSource, isUsableSource } from "./registry";
import type { CheckedClaim, CheckedSupport, Claim, ClaimScope, Jurisdiction } from "./types";

/** Normalize for verbatim comparison: unify quotes/dashes and collapse whitespace. */
export function normalizeForMatch(s: string): string {
  return s
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”‟]/g, '"')
    .replace(/[–—‑]/g, "-")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Which claim scopes are relevant for a job location. NYC-only material never reaches a non-NYC job. */
export function scopesFor(j: Jurisdiction): ClaimScope[] {
  if (j === "nyc") return ["nyc", "nys", "federal"];
  if (j === "nys_other") return ["nys", "federal"];
  return [];
}

const SOURCE_SCOPE: Record<"nys" | "nyc" | "federal", ClaimScope> = { nys: "nys", nyc: "nyc", federal: "federal" };

/**
 * Deterministic proof check for one support pointer. A support passes only if:
 * the chunk exists, its source is usable (not unavailable / not unapproved in strict mode),
 * the source's jurisdiction is relevant to the job location, and the quote appears verbatim.
 */
export function checkSupport(sup: Claim["support"][number], jurisdiction: Jurisdiction, strict?: boolean): CheckedSupport {
  const chunk = getChunk(sup.chunkId);
  if (!chunk) return { ...sup, ok: false, reason: "Source passage not found in the register." };
  const source = getSource(chunk.sourceId);
  if (!source) return { ...sup, ok: false, chunk, reason: "Source record missing." };
  if (!isUsableSource(source, strict)) {
    return { ...sup, ok: false, chunk, source, reason: source.reviewStatus === "unavailable" ? "Official source could not be retrieved." : "Source has not been approved for answers." };
  }
  if (!scopesFor(jurisdiction).includes(SOURCE_SCOPE[source.jurisdiction])) {
    return { ...sup, ok: false, chunk, source, reason: "Source does not apply to this job location." };
  }
  if (!normalizeForMatch(sup.quote) || !normalizeForMatch(chunk.text).includes(normalizeForMatch(sup.quote))) {
    return { ...sup, ok: false, chunk, source, reason: "Quoted words do not appear in the captured source text." };
  }
  return { ...sup, ok: true, chunk, source };
}

/** Independent claim-by-claim check. Every support must pass for a claim to count as supported. */
export function checkClaim(claim: Claim, jurisdiction: Jurisdiction, strict?: boolean): CheckedClaim {
  const support = claim.support.map((s) => checkSupport(s, jurisdiction, strict));
  const passed = support.filter((s) => s.ok).length;
  const status = support.length === 0 || passed === 0 ? "unsupported" : passed === support.length ? "supported" : "partially_supported";
  return { ...claim, support, status };
}
