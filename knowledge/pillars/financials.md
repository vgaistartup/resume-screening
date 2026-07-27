# Oracle Financials Pillar (FIN)

## Core Modules & Functional Architecture
1. **General Ledger (GL)**
   - **Key Entities**: Chart of Accounts (COA) Structure (Key Flexfield), Calendar, Currency, Accounting Convention.
   - **Concepts**: Ledgers, Ledger Sets, Data Access Sets, SLA (Subledger Accounting).
   - **Setup Tasks**: FSM (Functional Setup Manager) Ledger Configuration, Manage Accounting Configurations, Smart View queries, cross-validation rules (CVR).
   - **Tables**: `GL_BALANCES`, `GL_JE_HEADERS`, `GL_JE_LINES`.

2. **Payables (AP)**
   - **Key Entities**: Business Unit (BU), Supplier, Supplier Site, Payment Terms.
   - **Concepts**: Invoice Matching (2, 3, 4-way), IDR (Intelligent Document Recognition), Payment Process Profiles (PPP), payment runs.
   - **Tables**: `AP_INVOICES_ALL`, `AP_INVOICE_LINES_ALL`, `AP_PAYMENT_SCHEDULES_ALL`.

3. **Receivables (AR)**
   - **Key Entities**: Customer Account, Customer Site, Bill-to, Ship-to.
   - **Concepts**: AutoInvoice, Lockbox receipt processing, Revenue Recognition, receipt application.
   - **Tables**: `RA_CUSTOMER_TRX_ALL`, `RA_CUSTOMER_TRX_LINES_ALL`, `AR_CASH_RECEIPTS_ALL`.

## Advanced Depth Indicators
- Custom Subledger Accounting (SLA) Journal Entry Rule Sets.
- Multiple Ledger implementations (Primary Ledger, Secondary Ledger, Reporting Currency).
- Multi-Org Access Control (MOAC) setup and security profiles.
- Advanced Global Intercompany System (AGIS) rules.
- Rapid Implementation spreadsheet preparation and troubleshooting.
- ADFdi spreadsheet integration config for volume entry.
