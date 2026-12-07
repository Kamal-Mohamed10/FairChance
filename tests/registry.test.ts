import { describe, expect, it } from "vitest";
import { RULES } from "@/legal/rules";
import { CHUNKS, SOURCES } from "@/legal/registry";
import { checkClaim } from "@/legal/verify";

describe("legal source register", () => {
  it("every captured source has a content hash and version", () => {
    for (const s of SOURCES.filter((s) => s.reviewStatus !== "unavailable")) {
      expect(s.contentHash, s.id).toMatch(/^[0-9a-f]{64}$/);
      expect(s.versionId, s.id).toContain(s.id);
      expect(s.canonicalUrl, s.id).toMatch(/^https:\/\//);
    }
  });

  it("unavailable sources have no captured text", () => {
    for (const s of SOURCES.filter((s) => s.reviewStatus === "unavailable")) {
      expect(CHUNKS.some((c) => c.sourceId === s.id)).toBe(false);
    }
  });

  it("no source is marked approved before counsel review", () => {
    expect(SOURCES.some((s) => s.reviewStatus === "approved")).toBe(false);
  });
});

describe("every curated claim is supported verbatim by captured official text", () => {
  for (const rule of RULES) {
    for (const claim of rule.claims) {
      it(`${rule.key} / ${claim.id}`, () => {
        const checked = checkClaim(claim, "nyc", false);
        const failures = checked.support.filter((s) => !s.ok).map((s) => `${s.chunkId}: ${s.reason} — "${s.quote.slice(0, 80)}"`);
        expect(failures).toEqual([]);
        expect(checked.status).toBe("supported");
      });
    }
  }
});
