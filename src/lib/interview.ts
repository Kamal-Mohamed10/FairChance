/**
 * Interview Coach scenarios. Scripts are optional, respectful suggestions.
 * They never advise lying or concealing information unlawfully, and they
 * avoid categorical claims about the user's rights. Each links to the
 * source-backed rights topic that explains the underlying law.
 */
export interface Scenario {
  id: string;
  title: string;
  where: "nyc" | "nys_other";
  stage: string;
  employerSays: string;
  topicSlug: string;
  askPrompt: string;
  approaches: { label: string; text: string; note: string }[];
  avoid: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "nyc-interview-arrest",
    title: "Asked about your record in a first interview",
    where: "nyc",
    stage: "Interview, no offer yet",
    employerSays: "Before we go further, have you ever been arrested or convicted of anything?",
    topicSlug: "nyc-interview-questions",
    askPrompt: "In an interview in New York City, before any offer, the interviewer asked if I've ever been arrested or convicted.",
    approaches: [
      {
        label: "Redirect to your qualifications",
        text: "I'd really like to focus on my experience and what I can bring to this role. My understanding is that in New York City, background questions usually come after a conditional offer, and I'm happy to talk about anything relevant then.",
        note: "Calm and non-confrontational. It doesn't refuse forever; it points to the stage the guidance describes.",
      },
      {
        label: "Ask a clarifying question",
        text: "Could you tell me whether this position has a legal requirement for a background check before an offer? I want to make sure I understand the process.",
        note: "Some jobs are exempt. This invites the employer to name the law, without accusing them of anything.",
      },
    ],
    avoid: ["Giving false information. If you choose to answer, answer truthfully.", "Telling the employer they are breaking the law. Exemptions may apply, and you can raise concerns later with the Commission or legal aid."],
  },
  {
    id: "nyc-post-offer-conviction",
    title: "After a conditional offer: asked about convictions",
    where: "nyc",
    stage: "Conditional offer received",
    employerSays: "Congratulations on the offer. As the next step, do you have any criminal convictions or pending cases we should know about?",
    topicSlug: "conditional-offer",
    askPrompt: "I have a conditional offer for a job in New York City and the employer is now asking about convictions and pending cases.",
    approaches: [
      {
        label: "Answer truthfully and add context",
        text: "Yes, I have a conviction from [year]. Since then I've [worked at / completed / earned]. I'm happy to share references and documents, and I'd ask that they be considered.",
        note: "After a conditional offer, the guidance says employers may ask about convictions and pending cases. Evidence of rehabilitation is one of the factors they must consider.",
      },
      {
        label: "If your record has a non-conviction",
        text: "Could you clarify whether the question covers only convictions and pending cases? I want to answer accurately.",
        note: "NYC guidance says employers must never ask about or act on non-conviction records, such as dismissed cases or ACDs. Confirm how each case ended before answering.",
      },
    ],
    avoid: ["Denying a conviction that is not sealed or otherwise protected. Intentional misrepresentation can be held against you.", "Guessing about how a case ended. Check your record or ask legal aid first."],
  },
  {
    id: "nys-interview-conviction",
    title: "Outside NYC: asked about a prior conviction",
    where: "nys_other",
    stage: "Interview",
    employerSays: "Our application asks about prior convictions. Can you tell me about yours?",
    topicSlug: "denied-for-conviction",
    askPrompt: "I'm interviewing for a job in Albany and they asked about my prior conviction. Can they deny me because of it?",
    approaches: [
      {
        label: "Answer truthfully, focus on today",
        text: "I'm glad to be upfront. It was [general description, if you choose] in [year]. Since then I've [work, training, certificates, references]. I'd welcome the chance to show how I'd do in this role.",
        note: "Outside NYC, the NYC Fair Chance Act timing rules don't apply. Article 23-A limits how a conviction may be used in the hiring decision and requires specific factors to be considered.",
      },
      {
        label: "Mention a certificate, if you have one",
        text: "I also have a Certificate of Relief from Disabilities [or Good Conduct] that covers this conviction, and I can provide a copy.",
        note: "Under Correction Law § 753(2), a certificate creates a presumption of rehabilitation for the offenses it covers.",
      },
    ],
    avoid: ["Giving more detail than you're comfortable with. Short and honest is fine.", "Saying you have no record if you do."],
  },
  {
    id: "acd-or-dismissed",
    title: "Asked about a case that was dismissed or ended in an ACD",
    where: "nys_other",
    stage: "Application or interview",
    employerSays: "Have you ever been arrested, even if the charges were dropped?",
    topicSlug: "case-ended-in-my-favor",
    askPrompt: "An employer in Rochester asked if I've ever been arrested, even if charges were dropped. My case was dismissed.",
    approaches: [
      {
        label: "Know the rule before you answer",
        text: "Before answering, confirm how your case ended. For specific categories, such as non-pending cases that ended in your favor, ACDs and youthful offender adjudications, Executive Law § 296(16) says that if you are asked about them in violation of that subdivision, you may respond as if the arrest or its disposition did not occur.",
        note: "This applies only to the categories the statute lists. If you're not sure your case fits, ask legal aid before answering.",
      },
    ],
    avoid: ["Assuming every arrest is protected. A pending case, or a conviction that is not sealed, is treated differently."],
  },
  {
    id: "nyc-fair-chance-notice",
    title: "You received a Fair Chance Notice",
    where: "nyc",
    stage: "After background check",
    employerSays: "We've attached our Fair Chance Notice and a copy of your background report. We're considering withdrawing the offer.",
    topicSlug: "fair-chance-notice",
    askPrompt: "I got a Fair Chance Notice in New York City and they're considering withdrawing my conditional offer because of my conviction.",
    approaches: [
      {
        label: "Confirm receipt and respond in time",
        text: "Thank you. I received the Notice and the report on [date]. I'll send my response, with information about [time since the offense / work history / training / references], within the response period.",
        note: "The guidance says you get at least five business days after you receive both the inquiry and the analysis. Note the date you received them.",
      },
      {
        label: "Point out an error",
        text: "One item in the report isn't accurate: [describe]. I'm disputing it with the background company and attaching what I have.",
        note: "If a background reporting company prepared the report, federal rules described by the FTC give you the right to dispute errors with that company.",
      },
    ],
    avoid: ["Missing the response window. Write down the date you received both documents.", "Arguing about the past. Focus on facts, accuracy, and what has changed."],
  },
];
