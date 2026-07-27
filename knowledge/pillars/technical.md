# Oracle ERP Technical Pillar (TECH)

## Core Technical Components & Functional Architecture
1. **Oracle Integration Cloud (OIC)**
   - **Concepts**: Integrations (App-to-App, Scheduled, Publish/Subscribe), Connections, Adapters (ERP Cloud Adapter, REST, SOAP, FTP), Mappings, Orchestrations, Agents (On-Premises Connectivity Agent).
   - **Use Cases**: Real-time invoice synchronization, inbound purchase requisition loading, employee sync.

2. **Data Conversions & Inbound Integrations**
   - **EBS**: SQL*Loader, PL/SQL APIs, Open Interfaces (e.g. `AP_INVOICES_INTERFACE`), Concurrent Programs.
   - **Fusion**: FBDI (File-Based Data Import) templates, HDL (HCM Data Loader), OIC integration flow, REST/SOAP APIs.

3. **Reporting & Analytics**
   - **EBS**: Oracle Reports, XML Publisher (BI Publisher), Discoverer.
   - **Fusion**: OTBI (Oracle Transactional Business Intelligence), BI Publisher (BIP) SQL Data Models and RTF Templates, Smart View.

## Advanced Depth Indicators
- Writing complex BIP SQL queries directly against Fusion Cloud tables.
- Building scheduled OIC orchestrations handling volume processing with chunking.
- Custom PL/SQL API design, package development, performance tuning in EBS.
- EBS Online Patching architecture (dual file system, ADOP commands, edition-based redefinition).
- REST API payloads handling custom parameters and attachments in Fusion ERP.
