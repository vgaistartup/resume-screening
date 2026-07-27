# Oracle ERP: Master Reference for Resume Screening (History, Architecture, Modules, Certifications, Career Benchmarks)

## TL;DR
- Oracle ERP spans two living lineages a screener must treat differently: on-premises **E-Business Suite (EBS)** — 11i → R12 (12.0/12.1/12.2), now in Premier Support through at least 2037 under "Continuous Innovation" — and the strategic **Fusion Cloud (SaaS)** suite on OCI, on a quarterly release train (24A–25D, 26A+) with Redwood UX and embedded AI agents.
- Genuine seniority is proven by depth-and-breadth markers (number of **full-cycle implementations**, module depth, architecture ownership, EBS→Fusion migration experience) and by whether a résumé names **real setup objects, task names, table/API names, and correct certification code↔module mappings** — not just module keywords.
- The 2024–2026 market strongly favors **Fusion Cloud** skills (Oracle's Oct 15, 2025 press release states "11,000 organizations … turn to Oracle Fusion Cloud ERP to run their businesses"); EBS remains widely deployed and supported (so EBS skills retain value in support/migration) but new-build hiring, certifications, and partner demand center on Fusion, driving an EBS→Fusion migration wave.

## Key Findings

1. **Two lineages, one portfolio.** EBS (Oracle Applications/Oracle Financials heritage) and Fusion Cloud are architecturally unrelated. Fusion is the go-forward product; EBS is supported long-term (Premier Support to at least 2037 as of the 25 March 2026 announcement) but no EBS 12.3 is planned — customers "stay on 12.2 and take Continuous Innovation updates."
2. **Fusion is a quarterly SaaS train.** Release naming is YY + quarter letter (25A/25B/25C/25D) with internal version like 11.13.25.x; mandatory quarterly updates force regression testing and constrain customization to Oracle-approved extension points.
3. **Certifications rotate annually.** The stable identifier is the 4-digit exam stem (e.g., 1Z0-1054 = Financials General Ledger); the year suffix (-25/-26) rotates. A new entry-level "Foundations Associate / Process Essentials" tier (1Z0-1160-1 ERP, 1Z0-1162-1 HCM, 1Z0-1163-1 SCM, 1Z0-1161-1 CX) sits below the "Implementation Professional" track.
4. **Depth tells are objective.** True practitioners name specifics: EBS — flexfields (KFF/DFF), MOAC, SLA/XLA tables, concurrent programs, CEMLI/RICEFW; Fusion — LDG/PSU/TRU, FBDI/HDL, OTBI vs BIP, FSM offerings, security console duty/data roles, Fast Formula.

## Details

### 1. History & Evolution

**Origins → EBS.** Oracle's applications business began with Oracle Financials in the late 1980s, growing into "Oracle Applications." The lineage most screeners will see: **10.7 → 11 → 11i (11.5.x, e.g., 11.5.9, 11.5.10 CU1/CU2)** → **R12**. R12 base (12.0) released **31 January 2007**; **12.1** in **May 2009** (common levels 12.1.1/12.1.2/12.1.3); **12.2** in **September 2013**. R12.2's headline change was a full technology-stack overhaul onto **Oracle Fusion Middleware (WebLogic)** and the introduction of **Online Patching (adop / ADOP)** using a dual file system (run + patch editions, based on Edition-Based Redefinition). 12.2 code levels run 12.2.1 → 12.2.15; per Oracle-sourced reporting the latest release update pack is **EBS 12.2.15, released October 2025**, and EBS 12.2 has been certified with Oracle AI Database 26ai. Oracle named **12.2.7 as the error-correction baseline** (all customers should be at 12.2.7+ as of July 1, 2024, to simplify patching). Resume tell: candidates who worked pre-R12 will reference "Set of Books" (11i) vs "Ledger/Data Access Sets" (R12) and the 11i→R12 upgrade.

**Continuous Innovation & support timeline.** In **June 2018** Oracle announced the "Continuous Innovation" model for 12.2 and named it the long-term release with Premier Support "through at least 2030." Oracle has extended this roughly annually — 2030 → 2033 → 2034 → 2035 → 2036 → and, per Oracle's ebstech blog (Elke Phelps, Product Manager) on **25 March 2026**, **through at least 2037** (the ninth consecutive annual extension since Continuous Innovation began). EBS aligns with "Applications Unlimited" alongside PeopleSoft, JD Edwards EnterpriseOne, Siebel CRM, and Hyperion. Oracle also invested in **Enterprise Command Centers (ECCs)** (34 ECCs, ~135 dashboards) and Redwood UI touches for EBS.

**Shift to Fusion.** Fusion Applications were conceived after the mid-2000s acquisition spree (announced conceptually ~2005, developed through delays), with **general availability ~2011**. Fusion combines design ideas and talent from EBS, PeopleSoft, JD Edwards, and Siebel into a cloud-native suite. The "11" in Fusion version strings (11.13.x) reflects the 2011 start. Coexistence strategies (e.g., HCM Coexistence — Fusion HCM over EBS/PeopleSoft/SAP as system of record) were an early bridge; today the emphasis is full SaaS migration ("Oracle Soar" tooling assists EBS→Cloud).

**Acquisitions that shaped the portfolio (with prices/dates a knowledgeable candidate may cite):**
- **PeopleSoft — ~$10.3B, closed Jan 2005** (hostile ~18-month battle; brought PeopleSoft HRMS/Financials AND JD Edwards, which PeopleSoft had bought for ~$1.7–1.8B in 2003).
- **Siebel — ~$5.85B, 2006** (CRM; core of Fusion CRM heritage).
- **Hyperion — ~$3.3B, 2007** (EPM: Planning, HFM, Essbase — still the separate EPM stack).
- **BEA Systems — ~$8.5B, 2008** (WebLogic → Fusion Middleware).
- **Sun Microsystems — ~$7.4B, 2010** (Java, MySQL, hardware).
- **Taleo — ~$1.9B, 2012** (recruiting/talent acquisition SaaS — legacy ATS; predecessor to Oracle Recruiting Cloud).
- **RightNow — 2011/2012** (~$1.5B; customer service → CX Service).
- **ATG — 2010/2011** (~$1B; commerce).
- **NetSuite — ~$9.3B, 2016** (separate cloud ERP for SMB/subsidiaries; runs on OCI but sold/branded independently).
- **Cerner → Oracle Health — closed 8 June 2022** (announced 20 December 2021 as an all-cash tender offer of $95.00/share, ~$28.3B equity value — Oracle's largest-ever acquisition).
- Others: Primavera (2008, project/portfolio), Agile (2007, PLM), Micros (2014, retail/hospitality), Datalogix, Opower, Textura, Aconex. Screening nuance: NetSuite and Oracle Health are Oracle ERP-adjacent but distinct product lines; conflating "NetSuite" with "Fusion ERP Cloud" is a red flag.

**Current state (2025–2026).** Fusion runs on **Oracle Cloud Infrastructure (OCI)**. The **Redwood** design system is now the required UX to access embedded AI; Oracle is pushing customers to Redwood (Sales/Service by the 27A update in early 2027). At **Oracle AI World (Las Vegas, 15 Oct 2025)** Oracle announced embedded **AI agents** across Fusion. Per Oracle's fusioninsider blog, **Fusion Cloud ERP Release 26B includes four generally available AI agents for finance: Ledger Agent, Expenses Agent, Payables Agent, and Payments Agent** (with SCM/HCM agents also delivered), plus the **Fusion Applications AI Agent Marketplace** and **AI Agent Studio** (no-code agent builder; supports Model Context Protocol and Agent2Agent). Release **26B** introduced "Fusion Agentic Applications." An AI-based Fusion UI is slated for early 2026.

### 2. Technical Architecture

**EBS technical stack (on-prem / IaaS).** Three tiers: **Database tier** (Oracle DB), **Application tier** (Forms & Reports, Concurrent Processing, Fusion Middleware/WebLogic in 12.2, historically Apache/OC4J in 11i–12.1), and **Client/Web tier** (browser + Java plug-in; Jinitiator in 11i). Core building blocks a real EBS practitioner names:
- **AOL (Application Object Library)** — shared services layer: responsibilities, menus, request groups, profile options, value sets, flexfields, concurrent programs.
- **Flexfields** — **Key Flexfields (KFF)** (e.g., Accounting Flexfield/Chart of Accounts, Asset Category, Item Categories) and **Descriptive Flexfields (DFF)** for extensibility without changing base tables.
- **Multi-Org / MOAC (Multi-Org Access Control)** — Operating Units, Legal Entities, Inventory Orgs, Business Groups; context via `MO_GLOBAL.INIT` / `MO_GLOBAL.SET_POLICY_CONTEXT` (R12) vs `FND_CLIENT_INFO` (11i). **TCA (Trading Community Architecture)** for parties (HZ_PARTIES etc.).
- **Concurrent Manager / Concurrent Programs** — batch (SRS, request sets, Standard/Specialized managers).
- **SLA (Subledger Accounting)** — R12 rules engine between subledgers (AP/AR/FA/CM/Payroll) and GL; data in the **XLA** schema (XLA_AE_HEADERS, XLA_AE_LINES); enables custom accounting (AAD, Journal Line Types, Account Derivation Rules); **Financial Accounting Hub (FAH)** for non-Oracle sources. In 11i, subledgers posted directly to GL; in R12, transactions pass through SLA first.
- **Reporting/tools** — **XML/BI Publisher**, **Oracle Reports**, **Discoverer** (legacy), **Oracle Workflow** (WF), **Oracle Alerts**, **OAF (Oracle Application Framework)** for self-service web pages, **Forms Personalization**, **WebADI/ADI**, **FNDLOAD** (migrate AOL objects), **GL Wand** (third-party Excel add-in). **APEX** used for custom extensions.
- **Customization taxonomy — CEMLI** (Configuration, Extension, Modification, Localization, Integration), older acronym **RICE/RICEFW** (Reports, Interfaces, Conversions, Extensions, [Forms, Workflows]). Interface/open-interface tables + **APIs** (PL/SQL packages) for data loads. Design docs: **MD050** (functional), **MD070** (technical), **CV040** (conversions), **BR100** (setups), **TE040** (test scripts) — AIM deliverable codes.

**Fusion technical stack (SaaS on OCI).**
- **Functional Setup Manager (FSM)** — Setup and Maintenance work area; hierarchy **Offerings → Functional Areas → Features → Tasks**; **Implementation Projects**, **Configuration Packages** for setup migration; roles: Application Implementation Consultant/Manager.
- **Security** — **Role-Based Access Control (RBAC)** via **Security Console**: **Job/Abstract roles → Duty roles → Privileges**, plus **Data roles** and **data security policies**; **Data Access Sets** (GL), **business unit / asset book / ledger** security contexts; **Segment Value Security**.
- **Enterprise structures** — Chart of Accounts (value sets/segments), Ledgers (primary/secondary/reporting), Legal Entities, Business Units, Divisions, Cost Centers; in HCM the LDG/PSU/TRU chain.
- **Data load/integration** — **FBDI (File-Based Data Import)** (CSV templates → UCM/WebCenter Content → ESS import jobs) for ERP/SCM; **HDL (HCM Data Loader)** and **HSDL (HCM Spreadsheet Data Loader)** for HCM; **ADFdi** (ADF Desktop Integrator spreadsheets, e.g., journal/asset upload); **REST and SOAP web services**; **Oracle Integration Cloud (OIC)** (adapters, orchestration — the key modern integration tool); **BI Cloud Connector (BICC)** for bulk extract.
- **Reporting** — **OTBI (Oracle Transactional Business Intelligence)** (real-time, subject areas, ad hoc), **BI Publisher (BIP)** (pixel-perfect, eText, bursting), **Financial Reporting Studio (FRS)** and **Smart View** (GL/EPM); the **OTBI vs BIP vs BICC** distinction is a competency tell.
- **Extensibility** — **Sandboxes**, **Page Composer**, **Application Composer** (esp. CX), **Transaction Design Studio (TDS)** / **HCM Experience Design Studio**, **Groovy** scripting, **VBCS (Visual Builder)** and **APEX on Autonomous DB (ATP/ADW)** for PaaS4SaaS extensions, **Fast Formula** (HCM/Payroll/Comp/Absence rules).
- **Data migration patterns** — legacy → FBDI/HDL; coexistence/hybrid via OIC + BICC into data warehouses.

### 3. Functional Modules

**FINANCIALS.**
- **General Ledger (GL):** Chart of Accounts, Ledgers/Data Access Sets, journals, allocations, revaluation, translation, consolidation; EBS "Set of Books" (11i). Cert: 1Z0-1054 (GL). GL exam is hands-on (~90 min).
- **Accounts Payable (AP):** suppliers/supplier sites (TCA in Fusion), invoices (standard/PO-matched 2/3/4-way), payments/payment process requests (PPR), holds, 1099/withholding; **iExpense/Expenses** for T&E. Cert: 1Z0-1055 (Payables and Expenses).
- **Accounts Receivable (AR):** transactions (invoices, credit/debit memos), receipts (auto/manual/lockbox), AutoInvoice, revenue recognition, **Advanced Collections/Collections**, credit management, **iReceivables**. Cert: 1Z0-1056 (Receivables and Collections).
- **Fixed Assets (FA):** asset books (corporate/tax), categories, additions/mass additions, depreciation, retirements, transfers, CIP. Security context "asset books."
- **Cash Management (CM):** bank reconciliation, bank statements, cash positioning; Fusion **bank/branch/account** model.
- **Subledger Accounting (SLA)/Accounting Hub:** rules engine (see architecture); **Accounting Hub Cloud (FAH)** cert 1Z0-1060.
- **Tax:** **E-Business Tax (EBTax)** in EBS; **Fusion Tax** in cloud.
- Others: **Revenue Management (RMCS)**, **Lease Accounting (FLA)**, **Financial Consolidation Hub** (EBS)/**FCCS** (EPM), **Treasury**, budgeting via **Hyperion/EPBCS**. Reporting: FRS/OTBI/Smart View.

**SUPPLY CHAIN (SCM).**
- **Procurement:** Purchasing/PO (standard PO, **Blanket Purchase Agreements (BPA)**, contract/planned POs), **iProcurement / Self-Service Procurement** (requisitions, catalogs), **Sourcing** (RFI/RFQ/auctions), **Supplier Portal**, **Supplier Qualification Management**. P2P (Procure-to-Pay) cycle. Cert: 1Z0-1065 (Procurement).
- **Order Management (OM):** O2C (Order-to-Cash), order capture/fulfillment, **Global Order Promising (GOP)** with ATP/CTP/PTP, sourcing rules; EBS **Advanced Pricing**/Fusion **Pricing**.
- **Inventory (INV):** item master, subinventories, on-hand, move orders, cycle/physical counts, org transfers; Fusion adds **Internal Material Transfers (IMT)** (≈ IR-ISO in EBS), **Back-to-Back**, **Consigned Inventory**; replenishment via Min-Max. Cert: 1Z0-1073.
- **Cost Management:** Fusion redesigned around **Cost Organizations** and **Cost Books** (not transaction-embedded costs like EBS). Cert: 1Z0-1074.
- **Manufacturing:** EBS Discrete/Process (WIP, BOM, Routings); Fusion Manufacturing (work orders, work definitions). Cert: 1Z0-1075.
- **WMS** (cert 1Z0-1045), **Transportation/Global Trade (OTM/GTM)** (cert 1Z0-1079), **PLM/Product Hub / Agile PLM**, **Planning** (ASCP in EBS; Fusion Demand Management, Planning Central, S&OP, Supply Planning — cert 1Z0-1066), **Quality**, **Maintenance/EAM**.

**HUMAN CAPITAL MANAGEMENT (HCM).**
- **Core/Global HR:** enterprise chain **Legal Entity (Legal Employer / PSU) → Legislative Data Group (LDG) → Tax Reporting Unit (TRU)**; the LDG partitions payroll data by country legislation (auto-created as ISO 2-letter code + "Legislative Data Group"); BU/Division/Department/Cost Center; **Job vs Position** management; **Grades/Grade Rates/Grade Ladders**; tasks like **Manage Enterprise HCM Information**, **Manage Legal Entity HCM Information**, **Enterprise Structures Configurator (ESC)**. Cert: 1Z0-1046 (Global HR).
- **Payroll:** Elements/element entries/element eligibility, Payroll Definitions, Payroll Relationships, Balances/balance feeds, Run Types, Object Groups, Costing, **Calculation Cards**, Organization Payment Methods (OPM), Flows/QuickPay/Prepayments, Statement of Earnings (SOE). Cert: 1Z0-1050 (Payroll).
- **Absence Management:** Absence Plans (Accrual/Qualification/No Entitlement), Absence Types/Reasons, accrual & qualification plans. Cert: 1Z0-1047.
- **Time and Labor (OTL):** Time Cards, Worker Time Entry/Processing Profiles, Time Entry Rules, Layout Sets. Cert: 1Z0-1048.
- **Benefits:** Eligibility Profiles, Life Events, Programs→Plan Types→Plans→Options, Rates. Cert: 1Z0-1053.
- **Compensation:** Workforce Compensation Plans, Salary Bases, Individual Comp Plans (ICP), Total Compensation Statements. Cert: 1Z0-1049.
- **Talent Management:** Goals, Performance (documents, rating models, review periods), Talent Review (9-box), Succession/Talent Pools, Career Development, Profile Management, Dynamic Skills. Cert: 1Z0-1052.
- **Recruiting (ORC):** Job Requisitions/Templates, **Candidate Selection Process (CSP)** with Phases/States, Job Offers, Candidate Pools, Career Sites/CX, Recruiting Booster. Cert: 1Z0-1069. **Taleo** (Oracle Talent Acquisition Cloud/OTAC) is the legacy standalone ATS (Career Sections, Recruiting Center, Taleo Connect Client/TCC); ORC is its strategic replacement; Taleo→ORC migration is not directly supported by Oracle. Conflating the two is a red flag.
- **Learning (Oracle Learning Cloud):** Learning Items/Courses/Offerings/Specializations, Catalog, Assignments/Records, SCORM/AICC. Cert: 1Z0-1051.
- **HCM technical tools:** HDL, HSDL, HCM Extracts (outbound; often BIP eText + Data Loader Interface → UCM), Fast Formula, Page Composer/TDS, OTBI/BIP, REST/SOAP, OIC.

**PROJECT MANAGEMENT (PPM).** Project Costing, Project Billing, Project Control (budgeting/forecasting), Project Contracts, **Grants Management** (awards, sponsors, letters of credit), Project Resource Management, Project Performance Reporting; Project Foundation setups + SLA/GL integration; **PFM (Project Financial Management)** and **PEM (Project Execution Management)**. Roles: Project Manager, Project Accountant, Project Billing Specialist, Grants Manager. Cert: 1Z0-1057 (Project Management).

**CX/CRM (ERP-adjacent).** Sales Cloud, Service Cloud, CPQ (Configure-Price-Quote); Application Composer is the key extensibility tool. Foundations cert 1Z0-1161 (CX).

**ANALYTICS & EPM.** EPM Cloud is a separate stack (Hyperion heritage): **Planning/EPBCS & PBCS** (cert 1Z0-1080 Planning), **FCCS** (Financial Consolidation & Close; cert 1Z0-1081), **ARCS** (Account Reconciliation; cert 1Z0-1087), **PCMCS** (Profitability & Cost Mgmt; 1Z0-1082), **EDMCS** (Enterprise Data Management; 1Z0-1086), **TRCS** (Tax Reporting), **Narrative Reporting (EPRCS)**; **Data Management/FDMEE**; **Smart View**, **Calculation Manager**, **Essbase**. On-prem legacy: HFM, Hyperion Planning, DRM, Essbase. Analytics: **OBIEE → OAC (Oracle Analytics Cloud)**.

**TECHNOLOGY/PLATFORM.** OCI (Foundations 1Z0-1085, Architect Associate 1Z0-1072, Architect Professional 1Z0-997), OIC/Integration (1Z0-1042), Autonomous Database (ATP/ADW), APEX, JDeveloper/ADF, VBCS, PaaS4SaaS.

### 4. Implementation Methodology & Lifecycle

- **AIM (Application Implementation Method)** — classic EBS waterfall methodology ("Ask and Do"), with deliverable codes (RD050 requirements, BP080 future process, BR100 setups, MD050/MD070 designs, TE040 test scripts, CV040 conversions). **AIM for Business Flows (ABF)** = solution-driven ("Show and Tell"). Oracle formally **retired AIM as of 31 Jan 2011** in favor of OUM.
- **OUM (Oracle Unified Method)** — single method for all Oracle products; phases **Inception → Elaboration → Construction → Transition → Production**; used by Oracle Consulting.
- **Oracle Business Accelerators (OBA) / Oracle Accelerate** — rapid, pre-configured deployments.
- **Fusion Cloud methodology** — Oracle **True Cloud Method (TCM)**, **Oracle Cloud Success Navigator**; partner overlays (KPMG **Powered**, Deloitte **Ascend**, Capgemini **IMPACT**). Cloud phase pattern: **Prepare → Configure → Validate (Conference Room Pilots — CRP1/CRP2) → Test (SIT) → UAT → Deploy/Cutover → Realize/Hypercare**. Best practice: minimize customizations (target 90%+ standard config) because quarterly updates require regression testing; extensions must use approved points (Oracle JET/VBCS UI, OIC, ORDS/REST).
- **Roles:** Functional Consultant, Technical Consultant, Techno-Functional, Solution Architect, Integration Architect/Lead, Data Migration Lead, Testing Lead, Project Manager, Change Management Lead. Lifecycle phases screeners look for on resumes: fit-gap/CRP, SIT, UAT, cutover, go-live, hypercare/post-production support.

### 5. Certifications & Skill Validation

- **Naming convention:** "Oracle Fusion Cloud [Pillar]: [Module] [YEAR] Certified Implementation Professional," exam **1Z0-XXXX-YY**; **delta** exams **1D0-XXXX-YY-D**. Stable identifier = 4-digit stem; year suffix rotates (-25 → -26). By mid-2026 many -25 exams are retiring to -26 (e.g., FCCS 1Z0-1081-25 retired → -26; GL/Payables/Receivables/Talent -26 live).
- **Foundations Associate / Process Essentials tier (entry-level, MCQ, OMBP-based):** 1Z0-1160-1 (ERP), 1Z0-1162-1 (HCM), 1Z0-1163-1 (SCM), 1Z0-1161-1 (CX); plus Agentic AI Foundations (1Z0-1157-26) and OCI AI Foundations (1Z0-1122). The HCM Foundations exam is 60 min, 25 questions, 65% pass, free.
- **Financials:** 1Z0-1054 (GL), 1Z0-1055 (Payables/Expenses), 1Z0-1056 (Receivables/Collections), 1Z0-1060 (Accounting Hub).
- **SCM:** 1Z0-1073 (Inventory), 1Z0-1074 (Cost Mgmt), 1Z0-1075 (Manufacturing), 1Z0-1076/1077 (Order Mgmt/Pricing), 1Z0-1045 (WMS), 1Z0-1066 (Planning), 1Z0-1079 (Transportation/GTM), 1Z0-1065 (Procurement). *(Some SCM stems should be reconfirmed on education.oracle.com; WMS 1Z0-1045 and Planning 1Z0-1066 are directly confirmed.)*
- **HCM:** 1Z0-1046 (Global HR), 1Z0-1050 (Payroll), 1Z0-1047 (Absence), 1Z0-1048 (Time & Labor), 1Z0-1049 (Compensation), 1Z0-1053 (Benefits), 1Z0-1052 (Talent), 1Z0-1051 (Learning), 1Z0-1069 (Recruiting).
- **PPM:** 1Z0-1057 (Project Management); Project Financials line.
- **EPM:** 1Z0-1080 (Planning/EPBCS/PBCS), 1Z0-1081 (FCCS), 1Z0-1087 (ARCS), 1Z0-1082 (PCMCS), 1Z0-1086 (EDMCS).
- **Tech:** OCI 1Z0-1085 (Foundations), 1Z0-1072 (Architect Associate), 1Z0-997 (Architect Professional), 1Z0-1042 (OIC/App Integration Professional).
- **Correct code↔module mapping is itself a screening tool** — e.g., 1Z0-1051 = Learning (not Benefits), 1Z0-1052 = Talent, 1Z0-1053 = Benefits, 1Z0-1050 = Payroll, 1Z0-1049 = Compensation, 1Z0-1046 = Global HR. A résumé citing "Benefits 1Z0-1051" reveals a copy-paste error.
- Legacy EBS certs (e.g., 1Z0-215/216 Payables/GL, R12 Financials/SCM/HRMS tracks) appear on senior EBS resumes.

### 6. Career Progression & Experience Benchmarks

- **0–2 yrs (Associate/Fresher):** configuration, testing, documentation under supervision; 1 partial implementation or support role; often 1 Foundations or one Implementation Professional cert; single-module exposure. Green flag: correct terminology and named setup screens; red flag: only module keywords, no tasks/objects.
- **3–5 yrs (Consultant):** owns functional design (MD050/SDD), leads client workshops, small customizations/CEMLI, 1–3 full-cycle implementations, CRP/UAT participation, 1–2 module certs. Green flag: names table/API/screen specifics and CRP experience.
- **6–10 yrs (Senior/Lead Consultant, Module Lead):** end-to-end module ownership, cross-module integration, multiple (3–5+) full-cycle implementations, leads workstreams, mentors juniors, some pre-sales/estimation. Green flag: EBS→Fusion migration experience, multiple modules deep.
- **10–15 yrs (Architect/Principal):** solution architecture ownership, multi-pillar design, integration architecture (OIC), RFP/pre-sales, governance, quarterly-update strategy; 5–10+ implementations; often cross-lineage (EBS + Fusion).
- **15–20+ yrs (Chief Architect / Practice Lead / SME):** owns delivery methodology, practice P&L or large teams, executive client advisory, industry vertical specialization, thought leadership; names program-scale work and multiple global rollouts.
- **Breadth vs depth:** juniors show single-module depth; seniors show either deep multi-module or architecture breadth. Red flags at senior levels: only support/AMS (never a build), no full-cycle go-live, "architect" title with no design artifacts, wrong cert mappings, claiming "Platinum Partner" as a personal credential (it's a firm designation), or listing EBS and Fusion terms interchangeably without distinguishing lineage.
- **Keyword-stuffing detection:** genuine practitioners reference specific config tasks/objects (LDG/PSU/TRU, XLA tables, MO_GLOBAL, CSP phases, Fast Formula), release versions (24A–25D quarterly updates), and correct code↔module mappings; stuffers list module names and buzzwords without the "how."

### 7. Industry Context

- **System Integrators (major Oracle partners, largely Platinum-tier global SIs):** Accenture, Deloitte, IBM Consulting, Infosys, TCS, Wipro, Capgemini, Cognizant, NTT DATA, HCLTech, KPMG, PwC, EY; specialists/mid-tier: Mastek, Argano, Alithya, Apps Associates, Huron, Grant Thornton, Tech Mahindra, Inspirage (now Accenture), Collaborative Solutions (now Cognizant, HCM). Firm-branded methods on resumes: Deloitte **Ascend**, KPMG **Powered**, Capgemini **IMPACT**. Deloitte won multiple Oracle 2025 partner awards; Cognizant built its HCM practice via the Collaborative Solutions acquisition.
- **Oracle PartnerNetwork (OPN):** tracks (Cloud Build/Sell/Service), **Expertise / Advanced Expertise** designations earned via qualifiers; legacy tiers Platinum/Gold/Silver (historically Diamond). Big Four + IBM/Infosys/Wipro now publish agents on the Fusion AI Agent Marketplace (Oct 2025).
- **Third-party (independent) support:** **Rimini Street** (largest independent provider; supports EBS/PeopleSoft/JDE/Siebel/DB/middleware, including versions Oracle no longer supports; its Oracle EBS page states "Immediately save up to 50% on annual Oracle EBS support fees and up to 90% on total cost of ownership" — savings framed against Oracle's ~22%-of-net-license annual fee with 8% uplift; note the *Oracle v. Rimini Street* litigation found specific infringing practices but did not rule third-party support itself illegal), **Spinnaker Support**, Support Revolution. This is maintenance/managed-services experience — distinct from implementation; conflating them is a red flag.
- **Industries:** manufacturing, retail, financial services, healthcare (Oracle Health/Cerner), public sector (Oracle Public Sector), oil & gas, higher education, utilities, telecom. Vertical solutions and localizations are senior differentiators.
- **Market demand (2024–2026):** decisively toward **Fusion Cloud** — modern skills (VBCS, REST, OIC, FBDI/HDL) have larger talent pools while EBS technical skills (Forms/Reports, RICE, Apps DBA) are aging and harder to hire, which paradoxically keeps EBS support/migration skills valuable. The EBS→Fusion migration wave is a dominant hiring driver; candidates with both lineages plus migration experience are premium.

## Recommendations

1. **Score on specificity, not keywords.** Build the screening skill to reward named setup objects/tasks/tables/APIs per module (the depth tells above) and to flag resumes that list only module names. Weight "full-cycle implementation" count and named go-lives heavily for mid/senior roles.
2. **Validate certifications by stem, not suffix.** Match the 4-digit stem to the claimed module and treat wrong mappings as a red flag; treat the year suffix as informational (rotates annually). Distinguish Foundations Associate (entry) from Implementation Professional (practitioner). Reconfirm any automated match list against education.oracle.com since suffixes and a few SCM/PPM stems are time-sensitive.
3. **Separate lineages in sub-skills.** Create distinct EBS and Fusion sub-skills per module because terminology differs (Set of Books vs Ledger; MOAC vs BU security; SLA/XLA vs Accounting Hub; Forms/OAF vs VBCS/Redwood). Reward candidates who correctly distinguish them.
4. **Calibrate seniority by ownership.** Map 0–2 / 3–5 / 6–10 / 10–15 / 15–20+ bands to configuration → functional design → module/lead → architecture → practice leadership; require design artifacts and multi-implementation evidence for "architect"/"principal" claims.
5. **Weight migration & AI currency for 2025–2026 roles.** Prioritize EBS→Fusion migration experience, quarterly-update/regression management, OIC integration, and Redwood/AI-agent familiarity. Benchmark that flips the weighting: if a role is EBS-support-only, invert toward EBS DBA/RICE depth and 12.2 online patching (adop) expertise.

## Caveats

- **Time-sensitive facts:** certification year suffixes and Fusion release specifics change quarterly; the EBS Premier Support date (currently "at least 2037," extended March 2026) is extended roughly annually. The latest EBS RUP cited is 12.2.15 (Oct 2025). Some SCM/PPM exact 4-digit stems were corroborated partly via exam-aggregator sites rather than a single Oracle page and should be reconfirmed on education.oracle.com before automated matching.
- **Source quality:** Oracle's own documentation and Oracle University are authoritative; training-vendor blogs and "dumps" aggregators corroborate codes but are not authoritative for exam content and sometimes carry stale dates. Acquisition prices/dates are from reputable business press and Oracle/SEC filings.
- **Product boundaries:** NetSuite, Oracle Health (Cerner), and EPM are Oracle-portfolio but distinct from Fusion ERP Cloud; treat cross-claims carefully. The original task brief's implied cert mappings ("Benefits 1Z0-1051 / Talent 1Z0-1052") were partly incorrect — corrected here (1Z0-1051 = Learning, 1Z0-1053 = Benefits) — which is itself a useful résumé-error detector.