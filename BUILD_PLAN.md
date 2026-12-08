# FairChance build plan

Source of truth: *FairChance PRD / MVP / Claude Master Build Prompt v1.0 (2026-12-07)*.

## Done (first usable MVP slice)

- [x] Sprint 0: repo was empty; initialized Next.js 16 + TypeScript + Tailwind v4; no secrets committed; `.env.example`.
- [x] Sprint 1: public-service design system (light, USWDS-style; replaced the original dark theme at the founder's request), responsive shell with a header menu on mobile, landing, onboarding (all steps skippable), home, accessible forms, plus empty, loading, error, no-source and needs-more-facts states.
- [x] Sprint 2: source register with versioned, hashed snapshots captured from official pages; source type and review status; correction log; `/sources` page.
- [x] Sprint 3: rights library, 14 topics, location and stage filters, per-topic Verify panel.
- [x] Sprint 4: Ask flow with deterministic classification, clarification gates, location-first rule selection, word-for-word proof check, and unsupported material claims blocked.
- [x] Sprint 5: Interview Coach (5 scenarios plus free-entry) and incident journal (on-device; create, edit, delete).
- [x] Tests: all 12 PRD legal scenarios, red-team cases, and a proof check of every curated claim (93 tests).
- [x] Supabase schema with RLS on every user-owned table, and a cross-user RLS test (runs when test credentials are provided).

## Not done yet

- [ ] **Counsel review** of every rule, script, disclaimer and escalation path. Then mark sources `approved` and consider `FAIRCHANCE_STRICT_REVIEW=true`.
- [ ] Capture NYC Admin. Code § 8-107 text, and the CPL sections referenced by Exec. Law § 296(16) (160.50, 160.55, 160.57, 160.58, 160.59, 720.35).
- [ ] Find a working official EEOC URL (the PRD link is 404) and re-capture it.
- [ ] Re-check whether Correction Law Article 23-A has amendments after the 2014-09-22 revision shown on NYSenate.gov.
- [ ] Admin web UI for source import and review (today this is the documented file + script workflow).
- [ ] Account sync for the journal (Supabase Auth, magic link) on top of the existing schema, then run `tests/rls.test.ts`.
- [ ] Optional LLM adapter for rephrasing and an independent model verifier pass, constrained to verified claims.
- [ ] Playwright end-to-end tests; formal accessibility audit (screen readers, contrast).
- [ ] Error-report channel (`NEXT_PUBLIC_ERROR_REPORT_URL`), privacy contact, terms, retention policy.
- [ ] Spanish and other languages.
- [ ] Controlled pilot with a reentry or workforce partner.
