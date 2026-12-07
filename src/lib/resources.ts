/**
 * Help & referral directory. Every URL was opened and returned HTTP 200 on the
 * verifiedAt date. Phone numbers are omitted until verified from the official
 * page. Listing a resource is not a claim that it will take or win a case.
 */
export interface Resource {
  name: string;
  url: string;
  category: "Government agency" | "Legal help" | "Records";
  jurisdiction: "NYC" | "New York State" | "Federal";
  topics: string[];
  description: string;
  verifiedAt: string;
}

export const RESOURCES: Resource[] = [
  {
    name: "NYC Commission on Human Rights",
    url: "https://www.nyc.gov/site/cchr/index.page",
    category: "Government agency",
    jurisdiction: "NYC",
    topics: ["Fair Chance Act", "Complaints", "Current employees"],
    description: "The city agency that enforces the NYC Human Rights Law, including the Fair Chance Act.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "NYC Commission on Human Rights: Contact",
    url: "https://www.nyc.gov/site/cchr/about/contact-us.page",
    category: "Government agency",
    jurisdiction: "NYC",
    topics: ["Contact", "Complaints"],
    description: "Official contact options for the Commission.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "NYS Division of Human Rights",
    url: "https://dhr.ny.gov/",
    category: "Government agency",
    jurisdiction: "New York State",
    topics: ["Article 23-A", "Executive Law § 296", "Complaints"],
    description: "The state agency that enforces the NYS Human Rights Law. Correction Law § 755 names it as an enforcer of Article 23-A for private employers.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "NYS DCJS: Request your own criminal history",
    url: "https://criminaljustice.ny.gov/request-your-new-york-state-criminal-history",
    category: "Records",
    jurisdiction: "New York State",
    topics: ["Your record", "Errors"],
    description: "How to request your own New York State criminal history record, so you know exactly how each case ended.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "FTC: Report Fraud",
    url: "https://reportfraud.ftc.gov/",
    category: "Government agency",
    jurisdiction: "Federal",
    topics: ["Background reports", "FCRA"],
    description: "The FTC says to report employers that got a background report without your permission or skipped required notices, and background companies that included errors.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "LawHelpNY",
    url: "https://www.lawhelpny.org/",
    category: "Legal help",
    jurisdiction: "New York State",
    topics: ["Find free legal help", "Self-help information"],
    description: "A statewide directory of free legal services and self-help information in New York.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "Legal Action Center",
    url: "https://www.lac.org/",
    category: "Legal help",
    jurisdiction: "New York State",
    topics: ["Criminal records and employment", "Record errors"],
    description: "A nonprofit law and policy organization that works on discrimination against people with criminal records.",
    verifiedAt: "2026-12-07",
  },
  {
    name: "The Legal Aid Society",
    url: "https://legalaidnyc.org/",
    category: "Legal help",
    jurisdiction: "NYC",
    topics: ["Free legal services", "Employment", "Criminal records"],
    description: "Provides free legal services to low-income New Yorkers.",
    verifiedAt: "2026-12-07",
  },
];
