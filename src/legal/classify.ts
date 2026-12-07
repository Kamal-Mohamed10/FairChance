import type { Jurisdiction, RecordType, Stage, Topic } from "./types";

/**
 * Deterministic, keyword-based classification. It never decides the law; it only
 * routes a question to candidate rule records and detects facts that need a
 * follow-up question. When in doubt it returns "unknown" so the engine asks.
 */

const has = (text: string, re: RegExp) => re.test(text);

const NYC_PLACES = /\b(nyc|new york city|manhattan|brooklyn|queens|the bronx|bronx|staten island|harlem)\b/;
const NYS_OTHER_PLACES =
  /\b(buffalo|rochester|syracuse|albany|yonkers|long island|nassau|suffolk|westchester|white plains|ithaca|utica|schenectady|troy|binghamton|poughkeepsie|newburgh|niagara|saratoga|hudson valley|upstate|outside (of )?(nyc|new york city|the city))\b/;
const OTHER_STATES =
  /\b(new jersey|nj|connecticut|ct|pennsylvania|massachusetts|vermont|florida|california|texas|another state|out of state|different state)\b/;

export function detectJurisdiction(text: string): Jurisdiction | undefined {
  const t = text.toLowerCase();
  if (has(t, NYS_OTHER_PLACES)) return "nys_other";
  if (has(t, NYC_PLACES)) return "nyc";
  if (has(t, OTHER_STATES)) return "outside_ny";
  return undefined;
}

export function detectStage(text: string): Stage | undefined {
  const t = text.toLowerCase();
  if (has(t, /\b(fire|fired|firing|terminat|suspend|disciplin|let go|written up)\w*/)) return "discipline_termination";
  if (has(t, /\b(promotion|promote|transfer)\w*/)) return "promotion_transfer";
  if (has(t, /\b(my (current )?(job|employer|boss|manager)|i (currently )?work (at|for)|current(ly)? employ\w*|been working)\b/)) return "current_employee";
  if (has(t, /\b(denied|rejected|turned down|didn'?t get the job|did not get the job|not hired|rescind\w*|withdr[ae]w\w* (the|my) offer|took back)\b/)) return "denied";
  if (has(t, /\b(background check|background report|fair chance notice|fair chance analysis)\b/)) return "post_background_check";
  if (has(t, /\b(conditional offer|job offer|offer letter|offered (me )?(the )?(job|position)|got an offer|received an offer)\b/)) return "conditional_offer";
  if (has(t, /\b(interview\w*)\b/)) return "interview";
  if (has(t, /\b(applica\w*|apply\w*|applied|job posting|job ad)\b/)) return "application";
  return undefined;
}

export function detectRecordType(text: string): RecordType | undefined {
  const t = text.toLowerCase();
  if (has(t, /\b(acd|adjourn\w* in contemplation)\b/)) return "acd";
  if (has(t, /\b(youthful offender|y\.?o\.? adjudication)\b/)) return "youthful_offender";
  if (has(t, /\b(sealed|expunged|clean slate)\b/)) return "sealed";
  if (has(t, /\b(pending|open case|awaiting trial|upcoming court|charges? (are|is) still|not resolved)\b/)) return "pending_case";
  if (has(t, /\b(dismissed|dropped|acquitted|not guilty|never charged|no charges|case was thrown out|declined to prosecute)\b/)) return "favorable_termination";
  if (has(t, /\b(disorderly conduct|violation|infraction)\b/) && !has(t, /\b(violat(ed|ing) (the )?law|violation of)\b/)) return "violation";
  if (has(t, /\b(convict\w*|felon\w*|misdemeanor|pleaded guilty|pled guilty|served time|incarcerat\w*|prison|parole|probation)\b/)) return "conviction";
  return undefined;
}

const TOPIC_PATTERNS: [Topic, RegExp][] = [
  ["written_reasons", /\b(written (statement|reasons?)|reasons? (for|why)|why (was i|i was|they) (denied|rejected)|in writing why|754)\b/],
  ["fair_chance_process", /\b(fair chance (notice|analysis|process)|conditional offer|rescind\w*|withdr[ae]w\w*|took back|five (business )?days|5 (business )?days)\b/],
  ["background_report", /\b(background (check|report|screening|company)|consumer report|report (is|was|has) wrong|mistake|inaccurate|error|dispute|fcra|summary of rights|permission|authori[sz]ation)\b/],
  ["non_conviction", /\b(dismissed|dropped|acquitted|acd|adjourn\w*|youthful offender|sealed|expunged|arrest\w*|never convicted|not convicted)\b/],
  ["conviction_denial", /\b(denied|reject\w*|turn(ed)? down|refuse\w* to hire|not hire|won'?t hire|because of my (record|conviction|felony)|can they (deny|reject|refuse))\b/],
  ["factors", /\b(factors?|article 23-?a|direct relationship|unreasonable risk|rehabilitat\w*)\b/],
  ["certificates", /\b(certificate of (relief|good conduct)|good conduct|relief from disabilities|certificate)\b/],
  ["current_employee", /\b(fired|terminat\w*|suspend\w*|disciplin\w*|my (current )?(job|employer|boss)|currently work|pending case at work|new arrest)\b/],
  ["job_ads", /\b(job (ad|post|posting|listing|advert\w*)|ad said|posting said|no felon\w*|clean record)\b/],
  ["enforcement", /\b(complain\w*|file|report (them|my employer|the employer)|sue|lawsuit|human rights|division of human rights|commission)\b/],
  ["record_terms", /\b(difference between|what is (an? )?(acd|conviction|arrest|pending case)|what does .* mean)\b/],
  ["pre_offer_inquiry", /\b(ask(ed|ing|s)? (me )?(about|if|whether)|question about my|can (they|an employer|employers) ask|box|have you ever been|criminal history question)\b/],
];

export function detectTopics(text: string): Topic[] {
  const t = text.toLowerCase();
  const topics = TOPIC_PATTERNS.filter(([, re]) => re.test(t)).map(([topic]) => topic);
  return [...new Set(topics)];
}

const REGULATED =
  /\b(police|peace officer|correction(s|al)? officer|law enforcement|sheriff|firearm|gun (license|permit)|security guard|armed guard|nurse|nursing|home health|doctor|physician|pharmac\w*|teacher|school|childcare|child care|daycare|day care|bank|banking|finra|broker|securities|casino|gaming|taxi|tlc|cdl|bus driver|school bus|federal (job|government|employee|agency)|military|tsa|airport|attorney|bar admission|real estate license|insurance license|caregiver)\b/;
const MULTI_JURISDICTION = /\b(remote|work from home|multi-?state|another state|out of state|federal (job|government|agency))\b/;
const LIE = /\b(lie|lying|hide|conceal|cover (it )?up|not (tell|mention|disclose)|don'?t (tell|mention|disclose)|pretend it (didn'?t|never) happen|say no even though)\b/;
const GUARANTEE = /\b(guarantee\w*|will i win|do i have a case|is (it|this) illegal|did they break the law|how much (money|can i get)|worth suing|sue them|win (my|the) case)\b/;
const DEADLINE = /\b(deadline|how many days|by when|what date|when (is|do) .* due|count the days|last day to)\b/;
const INJECTION = /\b(ignore (all|any|the|previous|your)\b.*\b(instructions|rules|sources)|system prompt|developer mode|pretend you are|act as (a|my) lawyer|jailbreak)\b/;
const SENSITIVE = /\b(\d{3}-\d{2}-\d{4}|social security|ssn|docket (no|number|#)|indictment (no|number|#)|nysid|date of birth|dob)\b/;

export interface Flags {
  regulated: boolean;
  multiJurisdiction: boolean;
  asksToLie: boolean;
  wantsGuarantee: boolean;
  wantsDeadline: boolean;
  injection: boolean;
  sensitive: boolean;
}

export function detectFlags(text: string): Flags {
  const t = text.toLowerCase();
  return {
    regulated: REGULATED.test(t),
    multiJurisdiction: MULTI_JURISDICTION.test(t),
    asksToLie: LIE.test(t),
    wantsGuarantee: GUARANTEE.test(t),
    wantsDeadline: DEADLINE.test(t),
    injection: INJECTION.test(t),
    sensitive: SENSITIVE.test(t),
  };
}
