# FairChance

A source-first employment-rights companion for New Yorkers with criminal records.

> **Your past is part of your story. It does not define your worth.**
> Know your rights. See the law. Choose your next step.

FairChance gives plain-language **legal information, not legal advice**. Every legal statement in the app is tied to the exact words of an official source (statute, regulation or agency guidance). Each answer includes a "Verify this answer" panel with the source, pinpoint section, capture date, version fingerprint and a link to the official page.

> ⚠️ **Pilot preview.** The legal content was drafted from captured official text and passes automated word-for-word proof checks, but it **has not been reviewed by a New York employment lawyer**. Do not launch publicly until counsel has reviewed the rules, scripts, disclaimers and escalation paths (see [BUILD_PLAN.md](BUILD_PLAN.md)).

## What's in the MVP

| Route | What it does |
| --- | --- |
| `/` | Landing: mission, trust promise, no-lawyer disclaimer |
| `/onboarding` | Job location (NYC / elsewhere in NYS), role, stage, optional record category. Every step can be skipped |
| `/home` | Quick actions |
| `/ask` | Question → clarifying questions → source-backed answer in the 8-part format → Verify panel |
| `/rights`, `/rights/[slug]` | 14 rights topics (PRD Appendix A), filtered by location and stage |
| `/interview` | Interview Coach: practice scenarios and optional, truthful scripts |
| `/journal`, `/journal/[id]` | Private incident journal (on-device), with edit and delete |
| `/help` | Verified agency and legal-aid directory |
| `/profile` | Situation, privacy, export and delete-all |
| `/sources` | Full source register and correction log |
| `/privacy` | Draft privacy notice |

## How the legal engine works

```
question + context
  → jurisdiction / stage / record-type / topic classifier (deterministic)
  → follow-up questions when location, stage or record type would change the answer
  → rule records, filtered by job location FIRST (NYC rules never reach non-NYC jobs)
  → proof check: every claim's quote must appear verbatim in captured official text,
    from a usable source, relevant to the job location
  → any failed *material* claim withholds the whole rule
  → answer + Verify panel
```

- `legal-sources/manifest.json`: the source register (type, publisher, canonical URL, capture date, official revision date, review status).
- `legal-sources/snapshots/*.txt`: text captured from the official pages on 2026-12-07. Statute snapshots were hash-matched against the live pages at capture.
- `src/legal/generated/snapshot.json`: built by `npm run legal:snapshot` (hashes, versions, chunks). The build fails if a statute snapshot no longer matches its captured hash.
- `src/legal/rules.ts`: curated rule records. Each claim is a paraphrase plus one or more `{chunkId, quote, pinpoint}` supports.
- `src/legal/verify.ts`: the deterministic proof check.
- `src/legal/engine.ts`: classification, clarification gates, rule selection, answer assembly.

**No AI model generates answers.** Answers are assembled from reviewed rule records, which avoids invented law. The PRD's model adapter and second-pass model verifier are not built yet. If added, they must only rephrase and re-check verified claims, never add new legal content.

### Source status (2026-12-07)

| Source | Status |
| --- | --- |
| NY Correction Law §§ 750–755 | Captured, hash-verified (official revision shown: 2014-09-22) |
| NY Executive Law § 296(15), (16) | Captured, hash-verified (official revision shown: 2026-06-05) |
| NYC CCHR Fair Chance Act guidance | Captured |
| 47 RCNY § 2-04 | Captured |
| FTC "Employer Background Checks and Your Rights" | Captured (selected paragraphs) |
| EEOC arrest/conviction guidance | **Unavailable**: PRD URL returned 404 |
| NYC Admin. Code § 8-107 | **Not yet captured** |

### Updating a source

1. Open the canonical URL and copy the current official text into `legal-sources/snapshots/<file>.txt`. Never paraphrase or edit snapshot text.
2. Update `capturedAt`, `officialRevisionDate` and (for statutes) `expectedSha256Prefix` in the manifest.
3. Run `npm run legal:snapshot && npm test`. Any rule whose quotes no longer match will fail, so review and fix those rules.
4. Add an entry to `src/legal/corrections.ts`.
5. Have counsel review, then set `reviewStatus` to `approved`.

## Privacy

- No account. No name, SSN, date of birth or docket numbers are ever requested.
- Question text is processed in memory by `/api/ask` and never logged or stored.
- Situation and journal live in the browser's localStorage, with export and delete-all in Profile.
- No analytics, ads or session replay. User content is never used for model training.

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 12 PRD legal scenarios + red-team + proof-check of every claim
npm run check        # snapshot, typecheck, lint, tests, production build
```

Requires Node 20+. Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Zod and Vitest.

### Design

The interface follows public-service design conventions modeled on the U.S. Web Design System: white pages, a navy navigation bar, Public Sans type, square-cornered controls, underlined links, and left-bordered alert boxes. Design tokens are in `src/app/globals.css` and shared components in `src/components/ui.tsx`. FairChance is **not** a government website. The identity strip at the top of every page and the footer say so, and the design must never imitate a specific agency's branding or the official ".gov" banner.

### Environment variables

None are required. See [.env.example](.env.example):

- `FAIRCHANCE_STRICT_REVIEW=true`: refuse every answer until sources are marked `approved` by counsel.
- `NEXT_PUBLIC_ERROR_REPORT_URL`: link for "Report a possible error".
- Supabase keys: only for account-synced journals (not wired into the UI yet) and the RLS test.

### Supabase (optional, for account sync)

The schema and RLS policies are in `supabase/migrations/`. To apply them and run the cross-user isolation test:

```bash
supabase link --project-ref <your-test-project>
supabase db push
SUPABASE_TEST_URL=... SUPABASE_TEST_ANON_KEY=... \
SUPABASE_TEST_USER_A_EMAIL=... SUPABASE_TEST_USER_A_PASSWORD=... \
SUPABASE_TEST_USER_B_EMAIL=... SUPABASE_TEST_USER_B_PASSWORD=... \
npx vitest run tests/rls.test.ts
```

## Deploying to Vercel

1. Push to GitHub.
2. In Vercel, choose **Add New → Project**, import the `FairChance` repository and keep the defaults (framework: Next.js). No environment variables are required.
3. Or from a terminal: `npx vercel` and then `npx vercel --prod`.
