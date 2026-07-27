# Financials Module Reference (EBS + Fusion)

Use this to judge depth of Financials claims. For each module: what it covers, EBS vs Fusion terminology, and depth-markers (terms only genuine hands-on practitioners use). Score specificity, not keywords.

## General Ledger (GL)
- **Covers**: Chart of Accounts, ledgers, journals, allocations, revaluation, translation, consolidation, period close, intercompany.
- **EBS terms**: Set of Books (11i only — using it for R12/Fusion work = lineage confusion), Accounting Flexfield (KFF), Ledger + Ledger Sets + Data Access Sets (R12), FSG (Financial Statement Generator), MassAllocations, ADI/WebADI journal upload, GL_INTERFACE table, Journal Import, cross-validation rules (CVR), security rules.
- **Fusion terms**: Value sets/segments in FSM, primary/secondary/reporting ledgers, Data Access Sets, ADFdi journal upload (spreadsheet), Allocation rules via Calculation Manager, FRS (Financial Reporting Studio) / Smart View reports, OTBI GL subject areas, AutoPost/AutoReverse, cross-validation rules, Segment Value Security.
- **Depth-markers**: "defined the accounting calendar and opened first period", "built CVRs to block invalid combinations", "FSG row/column sets" (EBS) vs "Smart View ad hoc + FR Web Studio" (Fusion), GL_INTERFACE/Journal Import error handling, ledger currency vs entered currency, translation vs remeasurement distinction.
- **Follow-up question examples**: "Walk me through your CoA design — how many segments, which was the balancing segment, and why?" / "How did you handle a stuck Journal Import — which table did you check?"

## Accounts Payable (AP)
- **Covers**: suppliers, invoices, matching, payments, holds, withholding/1099, expenses integration.
- **EBS terms**: supplier sites, invoice batches, 2/3/4-way matching, payment batches → Payment Process Requests (PPR in R12), Payables Open Interface (AP_INVOICES_INTERFACE), invoice validation, holds/releases, iExpense, EBTax on AP.
- **Fusion terms**: supplier model on TCA, invoice imaging/IDR (Intelligent Document Recognition), PPR, FBDI AP invoice import template, Payables to GL via SLA, Expenses module, Payables AI Agent (26B, post-Oct-2025 only).
- **Depth-markers**: hold names (e.g., "Dist Variance", "Qty Rec"), interface rejection handling, PPR statuses, prepayment application, supplier merge, withholding tax setup.

## Accounts Receivable (AR)
- **Covers**: customers, transactions, receipts, collections, revenue recognition.
- **EBS terms**: TCA (HZ_PARTIES, HZ_CUST_ACCOUNTS), AutoInvoice (RA_INTERFACE_LINES_ALL), transaction types/sources, receipt classes/methods, AutoLockbox, Advanced Collections, iReceivables.
- **Fusion terms**: AutoInvoice via FBDI, receipt methods, lockbox, Collections work area, Credit Management, Revenue Management (RMCS) for ASC 606/IFRS 15.
- **Depth-markers**: AutoInvoice grouping/line-ordering rules, receivables activities, application rule sets, RA_INTERFACE rejection debugging, RMCS performance obligations.

## Fixed Assets (FA)
- **EBS/Fusion shared concepts**: corporate vs tax books, asset categories (KFF in EBS), mass additions (FA_MASS_ADDITIONS), depreciation methods/prorate conventions, CIP capitalization, retirements/reinstatements, transfers.
- **Depth-markers**: "Prepare Mass Additions vs Post", depreciation projection runs, what-if depreciation, tax book copy (Initial/Periodic Mass Copy), asset key flexfield vs category flexfield.

## Cash Management (CM)
- **Covers**: bank account model, statement import, reconciliation, cash positioning/forecasting.
- **Depth-markers**: bank/branch/account hierarchy (Fusion), BAI2/MT940/CAMT.053 statement formats, auto-reconciliation matching rules, external transactions.

## Subledger Accounting (SLA) / Accounting Hub
- **EBS R12**: rules engine between subledgers and GL; XLA schema (XLA_AE_HEADERS/XLA_AE_LINES), AAD (Application Accounting Definition), Journal Line Types, Account Derivation Rules; FAH (Financial Accounting Hub) for external sources. In 11i subledgers posted directly to GL — a resume describing SLA work "in 11i" is a lineage error.
- **Fusion**: Accounting Hub Cloud; SLA concepts carry over (journal entry rule sets, mapping sets, account rules).
- **Depth-markers**: custom AAD creation, mapping set + account rule design, Create Accounting program troubleshooting, transfer-to-GL modes.

## Tax, Expenses, Other
- **EBTax** (EBS R12) vs **Fusion Tax**: regime-to-rate flow, tax rules (determining factors, condition sets), place of supply.
- **Expenses/iExpense**: expense templates, audit rules, corporate card programs, per diem.
- **Revenue Management (RMCS)**, **Lease Accounting**, **Advanced Collections**, **Treasury**: presence of these niche modules with specifics = strong depth signal; as bare keywords in a long list = stuffing signal.

## Financials seniority calibration
- Junior (0-2): ran test scripts, entered setup under guidance, knows navigation.
- Mid (3-5): owned GL or AP/AR setup end-to-end, wrote BR100/FSM configuration, handled UAT defects, one or two full cycles.
- Senior (6-10): multi-module Financials lead, SLA customization, period-close support ownership, data conversion lead (GL balances, open AP/AR, asset conversion via mass additions).
- Architect (10+): CoA/enterprise-structure design authority, multi-ledger/multi-country design, EBS→Fusion Financials migration strategy, FAH architecture.
