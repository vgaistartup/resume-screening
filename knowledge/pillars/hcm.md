# Oracle Human Capital Management Pillar (HCM)

## Core Modules & Functional Architecture
1. **Global Human Resources (Core HR)**
   - **Key Entities**: Enterprise, Division, Legal Entity, Business Unit, Department, Job, Position, Location.
   - **Concepts**: 2-Tier and 3-Tier Employment Models, DateTrack history, Actions & Action Reasons, Person/Assignment Extra Information Types (EIT) and Descriptive Flexfields (DFF).
   - **Tables**: `PER_ALL_PEOPLE_F`, `PER_ALL_ASSIGNMENTS_M`, `HR_ALL_ORGANIZATION_UNITS`.

2. **Payroll**
   - **Key Entities**: Legislative Data Group (LDG), Consolidation Group, Payroll Definitions, Payroll Relationship.
   - **Concepts**: Elements, Element Entries, Calculation Cards, Costing, Retroactive Pay, Fast Formulas.
   - **Tables**: `PAY_PAYROLL_ACTIONS`, `PAY_RUN_RESULTS`, `PAY_ELEMENT_TYPES_F`.

3. **Talent Management / Recruiting (ORC)**
   - **Key Entities**: Talent Profiles, Requisitions, Job Offers, Candidate Pools.
   - **Concepts**: Profile Types, Content Items, Candidate Selection Process (CSP).

## Advanced Depth Indicators
- Writing and debugging complex Fast Formulas (FF) from scratch (e.g. Payroll, Absence, Compensation).
- HCM Data Loader (HDL) metadata files creation and load debugging.
- HCM Spreadsheet Data Loader (HSDL) custom template design.
- HCM Extract definition, custom user entity delivery options, and XML mapping.
- HCM Experience Design Studio layouts, action controls, and Autocomplete rules.
