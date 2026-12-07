import type { Stage } from "./types";

/** Rights library topics (PRD Appendix A). Each topic is backed only by rule records. */
export interface RightsTopic {
  slug: string;
  title: string;
  summary: string;
  ruleKeys: string[];
  jurisdictions: ("nyc" | "nys_other")[];
  stages: Stage[];
}

export const TOPICS: RightsTopic[] = [
  { slug: "nyc-interview-questions", title: "Can an NYC employer ask about my criminal history in the first interview?", summary: "What the NYC Fair Chance Act guidance says about questions before a conditional offer, and the exemptions.", ruleKeys: ["nyc-pre-offer-inquiry", "nyc-job-ads"], jurisdictions: ["nyc"], stages: ["application", "interview"] },
  { slug: "conditional-offer", title: "What is a conditional offer of employment?", summary: "How NYC defines a conditional offer and what an employer may do after making one.", ruleKeys: ["nyc-fair-chance-process-applicant"], jurisdictions: ["nyc"], stages: ["conditional_offer", "post_background_check"] },
  { slug: "arrest-vs-conviction", title: "What is the difference between an arrest and a conviction?", summary: "Why the category of your record changes which New York protections may apply.", ruleKeys: ["record-terms"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "interview", "conditional_offer", "current_employee"] },
  { slug: "case-ended-in-my-favor", title: "What if my case was dismissed or ended in my favor?", summary: "Executive Law § 296(16) protections for non-pending cases that ended in your favor.", ruleKeys: ["nys-non-conviction-records"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "interview", "conditional_offer", "current_employee"] },
  { slug: "acd", title: "What does an ACD mean for employment questions?", summary: "How New York treats an adjournment in contemplation of dismissal.", ruleKeys: ["nys-non-conviction-records"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "interview", "conditional_offer"] },
  { slug: "sealed-records", title: "What does a sealed record mean, and are there exceptions?", summary: "Which sealed records § 296(16) covers, and the exceptions it lists.", ruleKeys: ["nys-non-conviction-records"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "interview", "conditional_offer"] },
  { slug: "denied-for-conviction", title: "Can an employer deny me because of a conviction?", summary: "Correction Law Article 23-A: the general rule, its two exceptions, and who is covered.", ruleKeys: ["nys-article-23a-conviction"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "conditional_offer", "post_background_check", "denied"] },
  { slug: "article-23a-factors", title: "What are the Article 23-A factors?", summary: "The eight factors in Correction Law § 753 that employers must consider.", ruleKeys: ["nys-article-23a-conviction"], jurisdictions: ["nyc", "nys_other"], stages: ["conditional_offer", "post_background_check", "denied"] },
  { slug: "certificates", title: "Certificates of Relief from Disabilities and Good Conduct", summary: "The presumption of rehabilitation in Correction Law § 753(2), and how certificates affect mandatory bars.", ruleKeys: ["nys-certificates"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "conditional_offer", "denied"] },
  { slug: "fair-chance-notice", title: "What if I receive a Fair Chance Notice?", summary: "The NYC Fair Chance Process: the inquiry, the written analysis, and your time to respond.", ruleKeys: ["nyc-fair-chance-process-applicant"], jurisdictions: ["nyc"], stages: ["conditional_offer", "post_background_check"] },
  { slug: "background-check-errors", title: "What if my background check has inaccurate information?", summary: "Rights when an employer uses a background reporting company, including disputing errors.", ruleKeys: ["fcra-background-report"], jurisdictions: ["nyc", "nys_other"], stages: ["post_background_check", "denied"] },
  { slug: "written-reasons", title: "What can I ask for if I'm denied because of a prior conviction?", summary: "Correction Law § 754: a written statement of reasons on request.", ruleKeys: ["nys-754-written-reasons", "enforcement-routes"], jurisdictions: ["nyc", "nys_other"], stages: ["denied"] },
  { slug: "employee-pending-case", title: "What if I'm already employed and my employer learns about a pending case?", summary: "Protections for current employees, which differ inside and outside NYC.", ruleKeys: ["nyc-current-employee", "nys-current-employee"], jurisdictions: ["nyc", "nys_other"], stages: ["current_employee", "discipline_termination"] },
  { slug: "licensed-and-regulated-jobs", title: "Licensed, regulated and law-enforcement jobs", summary: "Why mandatory bars and licensing laws change the analysis, and why to get a legal review.", ruleKeys: ["nyc-regulated-or-mandatory-bar", "nys-regulated-or-mandatory-bar"], jurisdictions: ["nyc", "nys_other"], stages: ["application", "interview", "conditional_offer"] },
];

export const TOPIC_BY_SLUG = new Map(TOPICS.map((t) => [t.slug, t]));
