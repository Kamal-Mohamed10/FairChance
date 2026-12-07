import { z } from "zod";

/** Where the job is physically located — not where the user lives. */
export const JurisdictionSchema = z.enum(["nyc", "nys_other", "outside_ny", "unknown"]);
export type Jurisdiction = z.infer<typeof JurisdictionSchema>;

export const StageSchema = z.enum([
  "application",
  "interview",
  "conditional_offer",
  "post_background_check",
  "denied",
  "current_employee",
  "promotion_transfer",
  "discipline_termination",
  "unknown",
]);
export type Stage = z.infer<typeof StageSchema>;

/**
 * Record categories are deliberately coarse. We never ask for offense names,
 * docket numbers or dates. The distinctions below change which law applies.
 */
export const RecordTypeSchema = z.enum([
  "conviction",
  "pending_case",
  "favorable_termination",
  "acd",
  "youthful_offender",
  "violation",
  "sealed",
  "not_sure",
  "prefer_not_to_say",
]);
export type RecordType = z.infer<typeof RecordTypeSchema>;

export const RoleSchema = z.enum(["job_seeker", "current_employee", "unknown"]);
export type Role = z.infer<typeof RoleSchema>;

export const UserContextSchema = z.object({
  jurisdiction: JurisdictionSchema.default("unknown"),
  stage: StageSchema.default("unknown"),
  role: RoleSchema.default("unknown"),
  recordType: RecordTypeSchema.optional(),
});
export type UserContext = z.infer<typeof UserContextSchema>;

export type SourceType = "statute" | "regulation" | "official_guidance" | "secondary";
export type ReviewStatus = "approved" | "pending_counsel_review" | "unavailable" | "retired";

export interface LegalSource {
  id: string;
  title: string;
  publisher: string;
  sourceType: SourceType;
  jurisdiction: "nys" | "nyc" | "federal";
  citationLabel: string;
  canonicalUrl: string;
  capturedAt: string;
  officialRevisionDate?: string;
  effectiveNote?: string;
  captureMethod: string;
  reviewStatus: ReviewStatus;
  unavailableReason?: string;
  contentHash: string | null;
  versionId: string | null;
}

export interface LegalChunk {
  id: string;
  sourceId: string;
  versionId: string;
  sectionLabel: string;
  heading: string;
  text: string;
}

/** A pointer from a claim to the exact words in a captured source that support it. */
export interface Support {
  chunkId: string;
  /** Exact words from the source. Checked verbatim (whitespace/quote-normalized). */
  quote: string;
  /** Human pinpoint, e.g. "§ 752(1)" or "Part V — After the Conditional Offer". */
  pinpoint: string;
}

/** Claim jurisdictions say where a claim is relevant; a NYC claim is never shown for a non-NYC job. */
export type ClaimScope = "nyc" | "nys" | "federal";

export interface Claim {
  id: string;
  /** Plain-language statement. Paraphrase — always shown next to the quoted source text. */
  text: string;
  kind: "rule" | "exception" | "definition" | "process" | "deadline";
  scope: ClaimScope;
  material: boolean;
  support: Support[];
}

export interface Script {
  label: string;
  text: string;
}

export interface LegalRule {
  key: string;
  title: string;
  topics: Topic[];
  /** Job locations this rule may be shown for. */
  jurisdictions: Exclude<Jurisdiction, "unknown" | "outside_ny">[];
  stages?: Stage[];
  recordTypes?: RecordType[];
  shortAnswer: Partial<Record<"nyc" | "nys_other", string>>;
  whyItMayApply: string;
  claims: Claim[];
  dependsOn: string[];
  questionsThatChange: string[];
  couldNotVerify: string[];
  scripts?: Script[];
  nextSteps: string[];
  escalate?: boolean;
}

export const TopicSchema = z.enum([
  "pre_offer_inquiry",
  "non_conviction",
  "conviction_denial",
  "factors",
  "written_reasons",
  "fair_chance_process",
  "current_employee",
  "background_report",
  "job_ads",
  "regulated_job",
  "certificates",
  "record_terms",
  "enforcement",
]);
export type Topic = z.infer<typeof TopicSchema>;

export type SupportStatus = "supported" | "partially_supported" | "unsupported";

export interface CheckedSupport extends Support {
  ok: boolean;
  reason?: string;
  source?: LegalSource;
  chunk?: LegalChunk;
}

export interface CheckedClaim extends Omit<Claim, "support"> {
  status: SupportStatus;
  support: CheckedSupport[];
}

export type VerificationStatus =
  | "source_supported" // every material claim verified against approved sources
  | "source_supported_pending_review" // verified against captured official text, not yet lawyer-reviewed
  | "needs_more_facts"
  | "not_verified"
  | "out_of_scope";

export const ClarificationKeySchema = z.enum(["jurisdiction", "stage", "recordType"]);
export type ClarificationKey = z.infer<typeof ClarificationKeySchema>;

export interface Clarification {
  key: ClarificationKey;
  question: string;
  why: string;
  options: { value: string; label: string }[];
}

export interface RuleAnswer {
  ruleKey: string;
  title: string;
  shortAnswer: string;
  whyItMayApply: string;
  claims: CheckedClaim[];
  removedClaims: CheckedClaim[];
  dependsOn: string[];
  questionsThatChange: string[];
  couldNotVerify: string[];
  scripts: Script[];
  nextSteps: string[];
  escalate: boolean;
}

export interface Notice {
  kind: "escalate" | "policy" | "scope" | "deadline" | "privacy";
  title: string;
  body: string;
}

export interface AnswerResult {
  status: VerificationStatus;
  headline: string;
  context: UserContext;
  detected: { jurisdictionFromText?: Jurisdiction; stageFromText?: Stage; recordTypeFromText?: RecordType; topics: Topic[] };
  clarifications: Clarification[];
  notices: Notice[];
  answers: RuleAnswer[];
  sources: LegalSource[];
  registerVersion: string;
  engineVersion: string;
}
