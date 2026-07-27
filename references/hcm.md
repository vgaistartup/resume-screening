# Human Capital Management (HCM) Reference (EBS HRMS + Fusion HCM)

## Core HR / Global HR
- **Fusion enterprise-structure chain (the #1 depth test)**: Legal Entity (Legal Employer / PSU — Payroll Statutory Unit) → LDG (Legislative Data Group, partitions payroll by country legislation) → TRU (Tax Reporting Unit). Plus BUs, divisions, departments, jobs vs positions, grades/grade ladders/rates. FSM tasks like "Manage Enterprise HCM Information", "Manage Legal Entity HCM Information", Enterprise Structures Configurator (ESC).
- **EBS HRMS terms**: Business Groups, KFFs (Job/Position/Grade/People Group flexfields), organization hierarchies, DateTrack.
- **Depth-markers**: explaining LDG auto-creation, position management vs job management tradeoff, workforce structures loading via HDL, person number generation config.

## Payroll
- **Fusion terms**: elements + element entries + eligibility, payroll definitions, payroll relationships, balances/balance feeds, calculation cards, Organization Payment Methods (OPM), flows/QuickPay/prepayments, Statement of Earnings (SOE), costing setup, retro pay, object groups.
- **EBS terms**: elements/links, Fast Formulas, BEE (Batch Element Entry), payroll runs, costing/transfer to GL.
- **Depth-markers**: Fast Formula writing (formula types named), balance dimension usage, calculation card components per legislation, payroll flow pattern customization, retro event groups. Payroll is legislation-specific — country named (US/UK/India/etc.) = genuine; "global payroll" with no country = shallow.

## Absence Management
- **Fusion**: absence plans (accrual / qualification / no-entitlement), absence types/reasons/categories, plan enrollment, accrual formulas.
- **Depth-markers**: accrual matrix via Fast Formula, qualification band matrix, absence certification requirements.

## Time and Labor (OTL)
- **Fusion**: time entry/processing profiles, time card layouts (layout sets), time entry rules (TER) via Fast Formula/templates, repeating time periods.
- **EBS OTL**: preferences, OTLR, retrieval/deposit processes.

## Benefits
- **Fusion/EBS shared model**: Programs → Plan Types → Plans → Options; eligibility profiles; life events; rates/coverages; open enrollment.
- **Depth-markers**: life event triggering/collision handling, derived factors, standard vs unrestricted enrollment.

## Compensation
- **Fusion**: Workforce Compensation plans (cycles, worksheets, budgets), salary bases, Individual Compensation Plans (ICP), Total Compensation Statements.
- **Depth-markers**: worksheet column config, dynamic calculations, plan refresh/backout, alerts.

## Talent Management
- **Fusion**: goals, performance documents + rating models + review periods, Talent Review (9-box), succession plans/talent pools, career development, profile management (content library), Dynamic Skills.
- **Depth-markers**: eligibility for performance docs, calculated ratings, talent review meeting config.

## Recruiting — ORC vs Taleo (critical distinction)
- **ORC (Oracle Recruiting Cloud)**: part of Fusion HCM (GA ~2019). Job requisitions/templates, Candidate Selection Process (CSP) with phases/states, offers, candidate pools, career sites, Recruiting Booster.
- **Taleo (OTAC)**: legacy standalone ATS (acquired 2012). Career Sections, Recruiting Center, Taleo Connect Client (TCC).
- **Screening rules**: conflating Taleo and ORC = red flag. ORC claims before ~2019 = chronology contradiction. TCC named = genuine Taleo tech experience.

## Learning
- **Fusion Learning**: learning items/courses/offerings/specializations, catalog, assignments, SCORM/AICC content. (Cert 1Z0-1051 = Learning, NOT Benefits.)

## HCM technical toolkit (applies across modules)
HDL (HCM Data Loader) + HSDL (spreadsheet loader), HCM Extracts (outbound, often BIP eText), Fast Formula, Page Composer / Transaction Design Studio (TDS) / HCM Experience Design Studio, OTBI HCM subject areas, REST APIs, OIC for integrations, security: data roles + person security profiles + areas of responsibility (AOR).
- **Depth-markers**: HDL business object + .dat file structure named (e.g., Worker.dat, keys/SET codes), extract delivery options, autocomplete rules (Redwood era), user entity knowledge for Fast Formula.

## HCM seniority calibration
- Junior: data entry/testing, HDL template filling under guidance.
- Mid: owned Core HR or one talent module setup, wrote workbooks, ran UAT, basic Fast Formula edits.
- Senior: Payroll or multi-module lead, parallel run ownership (payroll), extracts/integration design, country rollouts.
- Architect: global HCM design (multi-LDG/PSU/TRU), security architecture, Taleo→ORC or EBS/PeopleSoft→Fusion HCM migration strategy, Redwood adoption planning.
