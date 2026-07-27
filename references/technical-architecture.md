# Technical / Architecture Reference (EBS stack + Fusion stack)

Use for technical and techno-functional roles, and to validate technical claims on any resume.

## EBS Technical Stack
- **Tiers**: DB tier (Oracle DB) / Apps tier (Forms & Reports, Concurrent Processing; WebLogic in 12.2, OC4J/Apache in 11i–12.1) / client (browser + Java; Jinitiator in 11i).
- **AOL (Application Object Library)**: responsibilities, menus, request groups, profile options, value sets, flexfields (KFF/DFF), concurrent programs. FNDLOAD for migrating AOL objects between instances.
- **Multi-Org**: Operating Units/Legal Entities/Inventory Orgs/Business Groups; R12 MOAC via MO_GLOBAL.SET_POLICY_CONTEXT (11i used FND_CLIENT_INFO — mixing these = lineage confusion). TCA for parties.
- **Customization taxonomy**: CEMLI (Configuration/Extension/Modification/Localization/Integration) or RICE/RICEFW. AIM deliverable codes: MD050 (functional design), MD070 (technical design), BR100 (setup), CV040 (conversion), TE040 (test scripts) — naming these correctly is a strong genuine-experience tell for EBS-era consultants.
- **Dev toolkit**: PL/SQL, Oracle Forms/Reports, OAF (Oracle Application Framework) pages + personalization, Forms Personalization, Workflow (WF), Alerts, XML/BI Publisher, WebADI, interface tables + public APIs, Discoverer (legacy).
- **12.2 specifics**: Online Patching (adop), dual file system (run/patch editions), Edition-Based Redefinition. adop cycle phases (prepare/apply/finalize/cutover/cleanup) named = real 12.2 Apps DBA/technical experience.
- **Apps DBA markers**: adpatch/adop, autoconfig, cloning (Rapid Clone), concurrent manager tuning, ECC (Enterprise Command Centers) setup.

## Fusion Technical Stack
- **Setup**: FSM (Functional Setup Manager) — Offerings → Functional Areas → Tasks; implementation projects; configuration packages (setup export/import between environments).
- **Security**: Security Console; job/abstract roles → duty roles → privileges; data roles + data security policies; custom role creation from role copies; Segment Value Security; HCM person security profiles/AOR.
- **Data loading**: FBDI (File-Based Data Import: CSV → UCM → ESS import jobs — knowing the UCM account + "Load Interface File for Import" job = genuine), HDL/HSDL (HCM), ADFdi spreadsheets, import/export management.
- **Integration**: REST + SOAP APIs, OIC (Oracle Integration Cloud — adapters, orchestrations, connections, lookups), BICC (BI Cloud Connector bulk extract), ATP/ADW + APEX or VBCS for PaaS4SaaS extensions, OCI Object Storage staging.
- **Reporting triad (competency test)**: OTBI (real-time subject areas, ad hoc) vs BIP (pixel-perfect, eText, bursting, data models over SQL) vs FRS/Smart View (GL/EPM balances). Candidates who articulate when to use which = genuine; "did OTBI reports" alone = weak.
- **Extensibility**: sandboxes, Page Composer, Application Composer (CX/HCM), Transaction Design Studio, Groovy, Visual Builder (VBCS), Redwood pages + Business Rules (post-2023), AI Agent Studio (post-Oct-2025 only).
- **Quarterly release fluency**: naming releases as 24A/24B/25C etc., regression testing cadence, opt-in features — currency signal for Fusion roles.

## Integration/Migration patterns (architect-level)
- EBS→Fusion migration: extract via SQL/BICC, transform, load via FBDI/HDL; coexistence phases; cutover/mock-conversion cycles; reconciliation reports.
- OIC patterns: scheduled vs app-driven orchestration, connectivity agent for on-prem, error hospital/resubmission design.
- Naming actual artifacts (mapping documents, conversion reconciliation, mock runs count) = genuine migration experience; "migrated EBS to cloud" alone = weak.

## Implementation methodology vocabulary
- EBS era: AIM (retired 2011) / OUM (Inception→Elaboration→Construction→Transition→Production).
- Fusion era: Oracle True Cloud Method, Cloud Success Navigator; partner methods: Deloitte Ascend, KPMG Powered, Capgemini IMPACT (claiming a partner method as a personal credential without having worked at that firm = inconsistency).
- Phase vocabulary any real implementer has: fit-gap, CRP1/CRP2, SIT, UAT, cutover, go-live, hypercare. Absence of ANY phase vocabulary on an "implementation consultant" resume = flag.
