/** Choice lists shared by the engine and client screens (no source data imported here). */
export const JURISDICTION_OPTIONS = [
  { value: "nyc", label: "New York City (any of the five boroughs)" },
  { value: "nys_other", label: "Elsewhere in New York State" },
  { value: "outside_ny", label: "Outside New York, remote, or multi-state" },
];

export const STAGE_OPTIONS = [
  { value: "application", label: "Applying" },
  { value: "interview", label: "Interviewing (no offer yet)" },
  { value: "conditional_offer", label: "I have a conditional offer" },
  { value: "post_background_check", label: "Background check is under way or done" },
  { value: "denied", label: "I was denied or the offer was withdrawn" },
  { value: "current_employee", label: "I currently work there" },
  { value: "discipline_termination", label: "Facing discipline or firing" },
];

export const RECORD_OPTIONS = [
  { value: "conviction", label: "A conviction (misdemeanor or felony)" },
  { value: "pending_case", label: "A case that is still open" },
  { value: "favorable_termination", label: "An arrest or case that ended in my favor (dismissed, acquitted)" },
  { value: "acd", label: "An ACD (adjournment in contemplation of dismissal)" },
  { value: "youthful_offender", label: "A youthful offender adjudication" },
  { value: "violation", label: "A violation, like disorderly conduct" },
  { value: "sealed", label: "A sealed record" },
  { value: "not_sure", label: "I'm not sure" },
];

