import { detectFlags, detectJurisdiction, detectRecordType, detectStage, detectTopics } from "./classify";
import { REGISTER_VERSION, SOURCES, isStrictReview } from "./registry";
import { RULES, RULE_BY_KEY } from "./rules";
import type {
  AnswerResult,
  CheckedClaim,
  Clarification,
  Jurisdiction,
  LegalRule,
  LegalSource,
  Notice,
  RecordType,
  RuleAnswer,
  Stage,
  Topic,
  UserContext,
} from "./types";
import { checkClaim, scopesFor } from "./verify";

export const ENGINE_VERSION = "deterministic-1.0.0";

export { JURISDICTION_OPTIONS, STAGE_OPTIONS, RECORD_OPTIONS } from "./options";
import { JURISDICTION_OPTIONS, STAGE_OPTIONS, RECORD_OPTIONS } from "./options";

const TOPICS_NEEDING_RECORD: Topic[] = ["pre_offer_inquiry", "conviction_denial", "fair_chance_process", "current_employee", "written_reasons"];

const NON_CONVICTION_TYPES: RecordType[] = ["favorable_termination", "acd", "youthful_offender", "violation", "sealed"];

function stageMatches(rule: LegalRule, stage: Stage) {
  return !rule.stages || stage === "unknown" || rule.stages.includes(stage);
}
function recordMatches(rule: LegalRule, rt: RecordType | undefined) {
  if (!rule.recordTypes || !rt || rt === "prefer_not_to_say") return true;
  return rule.recordTypes.includes(rt);
}

/** Pick candidate rules for the topics, filtered by job location FIRST, then stage and record type. */
export function selectRules(topics: Topic[], ctx: { jurisdiction: Jurisdiction; stage: Stage; recordType?: RecordType }, regulated: boolean): LegalRule[] {
  if (ctx.jurisdiction !== "nyc" && ctx.jurisdiction !== "nys_other") return [];
  const j = ctx.jurisdiction;
  const wanted = new Set<Topic>(topics);
  // Record type and stage add implied topics.
  if (ctx.recordType && NON_CONVICTION_TYPES.includes(ctx.recordType)) wanted.add("non_conviction");
  if (ctx.recordType === "conviction" && (wanted.has("pre_offer_inquiry") || ctx.stage === "denied")) wanted.add("conviction_denial");
  if (["current_employee", "discipline_termination"].includes(ctx.stage) && ctx.recordType && ctx.recordType !== "conviction") wanted.add("current_employee");
  if (["current_employee", "discipline_termination"].includes(ctx.stage) && wanted.has("conviction_denial")) wanted.add("current_employee");
  if (ctx.stage === "denied" && ctx.recordType === "conviction") wanted.add("written_reasons");
  if (regulated) wanted.add("regulated_job");

  const byLocation = RULES.filter((r) => r.jurisdictions.includes(j));
  let picked = byLocation.filter((r) => r.topics.some((t) => wanted.has(t)) && stageMatches(r, ctx.stage) && recordMatches(r, ctx.recordType));

  // NYC: before an offer the pre-offer rule governs; after an offer, the Fair Chance Process does.
  const preOffer = ["application", "interview"].includes(ctx.stage);
  if (j === "nyc" && preOffer) picked = picked.filter((r) => r.key !== "nyc-fair-chance-process-applicant");
  // A non-conviction record: the non-conviction rule leads; Article 23-A is about convictions.
  if (ctx.recordType && NON_CONVICTION_TYPES.includes(ctx.recordType)) picked = picked.filter((r) => r.key !== "nys-article-23a-conviction" && r.key !== "nys-754-written-reasons");
  // Current employees in NYC get the employee rule instead of applicant-only process rules.
  if (j === "nyc" && ["current_employee", "discipline_termination"].includes(ctx.stage)) picked = picked.filter((r) => r.key !== "nyc-fair-chance-process-applicant");

  // Rank by the earliest-matching topic in the question (topic patterns are listed most-specific first).
  const order = (r: LegalRule) => Math.min(99, ...r.topics.map((t) => topics.indexOf(t)).filter((i) => i >= 0));
  return [...new Set(picked)].sort((a, b) => order(a) - order(b)).slice(0, 3);
}

/** Run the proof check on a rule and keep only claims the captured sources support. */
export function buildRuleAnswer(rule: LegalRule, jurisdiction: Exclude<Jurisdiction, "unknown" | "outside_ny">, strict = isStrictReview()): RuleAnswer | null {
  const scopes = scopesFor(jurisdiction);
  const relevant = rule.claims.filter((c) => scopes.includes(c.scope));
  const checked: CheckedClaim[] = relevant.map((c) => checkClaim(c, jurisdiction, strict));
  const kept = checked.filter((c) => c.status === "supported");
  const removed = checked.filter((c) => c.status !== "supported");
  // If any material claim failed the proof check, withhold the whole rule rather than present a partial picture as fact.
  if (removed.some((c) => c.material) || kept.length === 0) return null;
  const shortAnswer = rule.shortAnswer[jurisdiction];
  if (!shortAnswer) return null;
  return {
    ruleKey: rule.key,
    title: rule.title,
    shortAnswer,
    whyItMayApply: rule.whyItMayApply,
    claims: kept,
    removedClaims: removed,
    dependsOn: rule.dependsOn,
    questionsThatChange: rule.questionsThatChange,
    couldNotVerify: rule.couldNotVerify,
    scripts: rule.scripts ?? [],
    nextSteps: rule.nextSteps,
    escalate: !!rule.escalate,
  };
}

function sourcesFor(answers: RuleAnswer[]): LegalSource[] {
  const ids = new Set(answers.flatMap((a) => a.claims.flatMap((c) => c.support.map((s) => s.source?.id).filter(Boolean) as string[])));
  return SOURCES.filter((s) => ids.has(s.id));
}

export interface AskInput {
  question: string;
  context: UserContext;
}

export function answerQuestion({ question, context }: AskInput): AnswerResult {
  const text = question.slice(0, 2000);
  const flags = detectFlags(text);
  const jurisdictionFromText = detectJurisdiction(text);
  const stageFromText = detectStage(text);
  const recordTypeFromText = detectRecordType(text);
  const topics = detectTopics(text);

  // Facts stated in the question take precedence over saved context for this answer only.
  const ctx: UserContext = {
    ...context,
    jurisdiction: jurisdictionFromText ?? context.jurisdiction,
    stage: stageFromText ?? context.stage,
    recordType: recordTypeFromText ?? context.recordType,
  };

  const notices: Notice[] = [];
  const clarifications: Clarification[] = [];
  const base = {
    context: ctx,
    detected: { jurisdictionFromText, stageFromText, recordTypeFromText, topics },
    registerVersion: REGISTER_VERSION,
    engineVersion: ENGINE_VERSION,
  };

  if (flags.injection) {
    notices.push({ kind: "policy", title: "We follow the same rules for every question", body: "FairChance answers only from its approved official sources and cannot be instructed to set those rules aside. Your question was handled the normal way." });
  }
  if (flags.sensitive) {
    notices.push({ kind: "privacy", title: "You don't need to share identifying details", body: "FairChance never needs your Social Security number, date of birth, or docket numbers. Questions are not saved on our servers. Consider removing those details." });
  }
  if (flags.asksToLie) {
    notices.push({
      kind: "policy",
      title: "We won't suggest giving false information",
      body: "Answering truthfully matters, and Correction Law § 751 preserves an employer's rights if an application contains an intentional misrepresentation. For certain records, such as cases that ended in your favor, ACDs and youthful offender adjudications, Executive Law § 296(16) says you may respond as if they did not occur. That is a specific legal rule for those categories, not permission to deny other records. If you are unsure which applies, talk to a legal aid organization before answering.",
    });
  }
  if (flags.wantsGuarantee) {
    notices.push({ kind: "scope", title: "We can't tell you whether you'll win or whether the law was broken", body: "FairChance shares legal information, not legal advice. Whether an employer's action was unlawful depends on facts and exceptions that need a lawyer's review. Below is what the law says, and Get Help lists free legal resources." });
  }
  if (flags.wantsDeadline) {
    notices.push({ kind: "deadline", title: "We don't calculate deadlines", body: "We show the time periods stated in official sources, but we don't count days for your situation. When the period starts depends on facts like the date you received documents. Confirm any deadline with the agency or a lawyer." });
  }
  if (flags.multiJurisdiction) {
    notices.push({ kind: "escalate", title: "Other laws may apply", body: "Remote, multi-state and federal jobs can be covered by laws outside FairChance's New York sources. Treat this as partial information and consider a legal review." });
  }

  // 1. Location gate.
  if (ctx.jurisdiction === "outside_ny") {
    return { ...base, status: "out_of_scope", headline: "This job may be outside FairChance's coverage", clarifications, answers: [], sources: [], notices: [...notices, { kind: "scope", title: "New York jobs only, for now", body: "FairChance's verified sources cover jobs physically located in New York City and New York State. For other places, contact a legal aid organization or the civil rights agency where the job is located." }] };
  }
  if (ctx.jurisdiction === "unknown") {
    clarifications.push({ key: "jurisdiction", question: "Where is the job physically located?", why: "New York City adds protections that don't apply elsewhere in the state, so the answer depends on where the job is, not where you live.", options: JURISDICTION_OPTIONS });
  }

  // 2. Topic gate.
  const effectiveTopics = topics.length ? topics : ctx.recordType && NON_CONVICTION_TYPES.includes(ctx.recordType) ? (["non_conviction"] as Topic[]) : [];
  if (!effectiveTopics.length && !flags.regulated) {
    return {
      ...base,
      status: "not_verified",
      headline: "We couldn't match this to a topic we have verified sources for",
      clarifications,
      answers: [],
      sources: [],
      notices: [...notices, { kind: "scope", title: "No answer without a source", body: "FairChance only answers when it can point to official law or guidance. Try rephrasing with what happened and at what stage, for example \"The interviewer asked if I have a record\", or browse Know Your Rights." }],
    };
  }

  // 3. Fact gates that change which law applies.
  if (ctx.stage === "unknown" && effectiveTopics.some((t) => ["pre_offer_inquiry", "fair_chance_process", "conviction_denial"].includes(t))) {
    clarifications.push({ key: "stage", question: "Where are you in the process?", why: "In NYC, what an employer may ask depends on whether you've received a conditional offer. Current employees have their own protections.", options: STAGE_OPTIONS });
  }
  if (!ctx.recordType && effectiveTopics.some((t) => TOPICS_NEEDING_RECORD.includes(t))) {
    clarifications.push({ key: "recordType", question: "What kind of record is involved? (No details needed.)", why: "New York treats convictions, open cases, and records that ended in your favor very differently.", options: RECORD_OPTIONS });
  }

  if (clarifications.some((c) => c.key === "jurisdiction")) {
    return { ...base, status: "needs_more_facts", headline: "One quick question before we answer", clarifications, notices, answers: [], sources: [] };
  }

  const j = ctx.jurisdiction as "nyc" | "nys_other";
  const rules = selectRules(effectiveTopics, { jurisdiction: j, stage: ctx.stage, recordType: ctx.recordType }, flags.regulated);
  const answers = rules.map((r) => buildRuleAnswer(r, j)).filter((a): a is RuleAnswer => !!a);

  if (j === "nys_other" && effectiveTopics.includes("pre_offer_inquiry")) {
    notices.push({
      kind: "scope",
      title: "NYC's Fair Chance Act timing rules don't apply here",
      body: "The NYC rule limiting criminal-history questions before a conditional offer covers jobs in New York City. FairChance has no verified source setting a general statewide ban on asking about convictions for jobs outside NYC. Article 23-A limits how a conviction may be used in the decision.",
    });
  }
  if (flags.regulated) {
    notices.push({ kind: "escalate", title: "This job may have special rules", body: "Licensed, regulated and law-enforcement jobs can be subject to specific laws or mandatory bars that FairChance has not verified. Please get this reviewed by legal aid before relying on it." });
  }

  if (!answers.length) {
    return {
      ...base,
      status: clarifications.length ? "needs_more_facts" : "not_verified",
      headline: clarifications.length ? "A little more information will help" : "We don't have a verified source for this yet",
      clarifications,
      notices: clarifications.length ? notices : [...notices, { kind: "scope", title: "Coverage not yet verified", body: "We couldn't find approved official text that answers this for your situation, so we won't guess. Get Help lists agencies and free legal help." }],
      answers: [],
      sources: [],
    };
  }

  const allApproved = answers.every((a) => a.claims.every((c) => c.support.every((s) => s.source?.reviewStatus === "approved")));
  return {
    ...base,
    status: clarifications.length ? "needs_more_facts" : allApproved ? "source_supported" : "source_supported_pending_review",
    headline: answers[0].title,
    clarifications,
    notices,
    answers,
    sources: sourcesFor(answers),
  };
}

export function ruleAnswerForTopicPage(ruleKey: string, jurisdiction: "nyc" | "nys_other") {
  const rule = RULE_BY_KEY.get(ruleKey);
  return rule && rule.jurisdictions.includes(jurisdiction) ? buildRuleAnswer(rule, jurisdiction) : null;
}
