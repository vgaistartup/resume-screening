# PPM (Projects) + EPM (Hyperion heritage) Reference

## Project Portfolio Management (PPM)

- **Covers**: Project Foundation, Project Costing, Project Billing, Project Control (budgets/forecasts), Project Contracts, Grants Management, Project Resource Management, Project Performance Reporting.
- **Fusion split**: PFM (Project Financial Management) vs PEM (Project Execution Management).
- **EBS terms**: PA module, expenditure types/categories, transaction sources, burden schedules, AutoAccounting, distribution/interface to GL (PRC processes: "PRC: Distribute Labor Costs" etc.), capital projects/CIP to FA, billing extensions, event-based billing.
- **Fusion terms**: project types/templates, expenditure items, transaction controls, burdening, project contracts + bill plans/revenue plans, SLA integration, budgetary control, Grants (awards, sponsors, funding sources, letters of credit).
- **Depth-markers**: AutoAccounting vs SLA account derivation distinction (EBS), billing methods (T&M vs fixed price vs percent complete), unbilled/unearned reconciliation, capitalization flow to Fixed Assets, intercompany/interproject billing, award budget vs project budget (Grants).
- **Roles**: Project Accountant vs Project Billing Specialist vs Grants Manager — matching role language to module claims is a consistency check.
- **Seniority**: senior PPM people always describe the Costing→Billing→Revenue→GL flow end-to-end and name the reconciliation pain points; juniors list module names.

## EPM (separate stack — Hyperion heritage)

EPM ≠ Fusion ERP. It is a distinct product family; a resume claiming "Oracle Fusion" from EPM-only work is a scope-inflation flag (and vice versa).

- **Cloud products**: Planning (EPBCS/PBCS), FCCS (Financial Consolidation & Close), ARCS (Account Reconciliation), PCMCS (Profitability & Cost Mgmt), EDMCS (Enterprise Data Management), TRCS (Tax Reporting), Narrative Reporting (EPRCS).
- **On-prem legacy**: Hyperion Planning, HFM (Financial Management), Essbase, DRM, FDMEE.
- **Cross-cutting tools**: Smart View (Excel add-in), Calculation Manager (business rules), Data Management/Data Exchange (FDMEE heritage), EPM Automate (CLI), Groovy rules (Planning).
- **Depth-markers**: dimension design (sparse vs dense — Essbase heritage), business rule/Groovy authoring, data load rules + mappings in Data Management, consolidation journals + intercompany eliminations (FCCS), reconciliation compliance formats (ARCS), metadata governance via EDMCS, EPM Automate scripted pipelines.
- **Chronology notes**: "PBCS" ~2014+, "EPBCS" ~2016+, FCCS ~2016+. HFM/Hyperion Planning claims are legitimately older (2000s).
- **Seniority**: junior = data loads + form building; mid = dimension/rule ownership; senior = application design + close-cycle ownership; architect = multi-pod EPM landscape design, ERP↔EPM integration architecture (GL balances → FCCS/Planning), migration from HFM→FCCS or Hyperion Planning→EPBCS.
