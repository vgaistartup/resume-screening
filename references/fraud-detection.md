# Fraud Detection & Verification Methods (always read)

## The two-axis principle
Keep Fit and Trust separate. Never let a high skills match hide authenticity risk; never let unverifiable claims zero-out a genuinely strong profile. "Strong Match — Verify First" is the most valuable output tier.

## Deterministic checks (highest confidence — run first)
1. **Chronology** (`tables/ga_dates.json`): pre-GA technology claims are hard contradictions. Also check totals: "N years of Fusion" cannot exceed (current year − 2011), and realistically (current year − 2013/14) for adoption-era plausibility.
2. **Cert mapping** (`tables/cert_map.json`): stem↔module pairing.
3. **Timeline math**: overlaps, gaps >6mo, graduation-vs-first-job, identical tenures, impossible implementation counts (each full cycle ≈ 6-18 months).

## Web verification (graded, never binary)
Per named client/employer, search in this order and stop when confirmed:
1. `"[company]" Oracle` + `site-style` sources: oracle.com customer stories, SI partner case studies (Deloitte/Accenture/KPMG/Terillium/etc.), press releases/go-live announcements.
2. Technographic mentions ("companies using Oracle Fusion/EBS" databases, displacement news).
3. The company's own job postings mentioning Oracle Fusion/EBS (strong circumstantial signal they run it).
4. Company existence basics: website, LinkedIn company page, employee footprint with Oracle-related titles; India: MCA registration; elsewhere: registries/Crunchbase.
Grade: **Confirmed / Plausible / Unconfirmed (neutral!) / Contradicted** with source link. Small, private, non-US companies legitimately have thin footprints — Unconfirmed must never be treated as negative on its own.

## Education checks
- India: institution on UGC recognized list (and NOT on the UGC fake-universities list — periodically ~20-32 named fakes, concentrated in Delhi/UP); AICTE approval for technical institutions; degrees post-2017 verifiable via DigiLocker/NAD in principle.
- US: accredited institution (National Student Clearinghouse-style verification is the formal channel; heuristically, check the institution is real/accredited and the degree title plausible for it).
- Universal heuristics: degree-title plausibility, graduation-year vs career-start plausibility, name-similarity to famous universities (mill pattern), internal consistency across sources.

## LinkedIn / candidate-profile OSINT checks (distinct from company verification above)
If the user supplies or you can find the candidate's LinkedIn (or similar public profile), cross-check the profile itself, not just the companies it names:
- **Resume-vs-LinkedIn consistency**: employer names, titles, and date ranges should match within reasonable rounding. Large discrepancies (different employer, different title, materially different dates) are a real flag; minor date-rounding is not.
- **Profile authenticity signals**: a newly created profile, minimal connections, no activity history, no skill endorsements or recommendations referencing the claimed Oracle modules, or a profile photo that looks like a stock image are documented patterns of a fabricated supporting profile used as a prop. Flag but do not conclude fraud from this alone — verify with the recruiter.
- **Endorsement/recommendation check**: genuine multi-year Oracle practitioners typically accumulate module-specific endorsements and colleague recommendations over time; a high-seniority claim paired with zero Oracle-specific endorsements is a soft flag worth a follow-up question, not a rejection.
- **Corroboration, not proof**: connections who also list the same claimed client + Oracle at the same time period add supporting (not conclusive) evidence.

## Duplicate / template-resume detection (run automatically when screening a batch)
When multiple resumes are screened together for the same requirement, compare project-description paragraphs across the batch. Near-identical or word-for-word matching project narratives across different, unrelated candidates is a known bench-sales "shared/template resume" pattern — flag both/all matching resumes explicitly and name which ones matched. This check only applies within a batch; do not claim to check against resumes outside the current session unless the user has supplied a corpus to compare against.

## Bench-sales / staffing fraud patterns (Oracle IT staffing specific)
- **Template resumes**: near-identical project paragraphs across candidates. In batch screening, fuzzy-compare project descriptions across the batch; flag matches.
- **Evasive genericness**: "leading US healthcare client" + no modules/versions/scope/deliverables = evasion pattern. Distinguish from legitimate NDA redaction (see below).
- **Skill-version mismatch**: stack inconsistent with dates (chronology engine catches most).
- **AI-polish note**: clean grammar is no longer a trust signal either way; judge structure/specificity/consistency, not writing quality.
- **Proxy-interview risk stack**: generic clients + suspiciously perfect JD mirroring + thin specifics → recommend live video technical validation explicitly in the report.

## NDA redaction — legitimate vs evasive
- **Legitimate (never penalize)**: client name sanitized ("Fortune 500 beverage company") but industry, region, size tier, modules, versions, scope, role, quantified outcomes all present. Standard consulting practice.
- **Evasive (flag)**: genericness extends to everything — no modules, no versions, no scope, no deliverables.
- Score the surrounding specificity, not the redaction.

## Specificity density (the master heuristic)
Ratio of checkable specifics to buzzwords. Checkable specifics: FSM task names, table names (GL_INTERFACE, XLA_AE_LINES, RA_INTERFACE_LINES_ALL, PO_HEADERS_ALL, FA_MASS_ADDITIONS), FBDI/HDL template names, Fast Formula types, adop phases, OIC adapter names, release tags (24B/25C), cert stems, AIM doc codes (MD050/MD070/BR100), go-live dates, quantified scope. High density = genuine; module-name-only = stuffed.

## Follow-up question generation (for every Medium/Low flag)
Generate questions only a hands-on practitioner answers fluently, drawn from the relevant module reference's depth-markers. Patterns:
- Error-path: "What did you check when [Journal Import / AutoInvoice / HDL load] rejected records?"
- Design-decision: "Why job management vs position management?" / "How many CoA segments and why?"
- Sequence: "Walk me through your cutover weekend for [module]."
- Tool-specific: "Which FBDI template, which ESS job, what were common rejection errors?"

## Language rules
- Say Contradicted/Unconfirmed/inconsistent — never "fake"/"fraudulent"/"lying".
- Report is plausibility triage, not a background check; state the disclaimer.
- Never use or mention protected characteristics (age, DOB, photo, gender, religion, nationality) in any assessment.

## Legal & compliance guardrails (state when relevant; this is not legal advice)
- **Job-relevance only**: every check must tie to job-relevant, publicly available information. Do not surface or reason about protected characteristics even if incidentally visible on a resume/profile (US EEOC principle).
- **Not a consumer report**: this screening is a plausibility/triage aid from public information, not a certified background check. If the organization's process resembles a formal "consumer report" (e.g., a third-party verification service is layered on top), FCRA-style disclosure and candidate consent apply in the US — recommend the recruiter obtain consented, formal verification (education/employment) before any adverse decision.
- **Data minimization (GDPR/UK GDPR/India's DPDP Act)**: when processing candidate personal data found via public search, use only what's needed for this specific screening task; don't retain or aggregate beyond that. Flag to the user when a case looks ambiguous enough to warrant human/legal review rather than an automated call.
- **Default to neutral on absence of evidence**: "Unconfirmed" must never be treated as "guilty" — this avoids penalizing legitimate candidates from small, regional, non-US, or low-digital-footprint employers, and avoids disparate impact on candidates from regions with lower LinkedIn/web adoption.
