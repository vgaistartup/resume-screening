# CX/CRM + Platform & Analytics Reference

Covers the two areas thinnest elsewhere: CX (for techno-functional Oracle consultants who also touch Sales/Service Cloud) and the platform/analytics tooling that cuts across all ERP pillars.

## CX / CRM (Sales Cloud, Service Cloud, CPQ)
- **Scope note**: CX is ERP-adjacent, not ERP core. A resume built entirely around CX with no ERP module depth is a scope mismatch if the JD asks for ERP (Financials/SCM/HCM/PPM); flag the mismatch rather than scoring it as equivalent.
- **Sales Cloud**: opportunities, leads, territories, forecasting; Application Composer (the key extensibility tool — same tool name appears in HCM extensibility, don't confuse with FSM).
- **Service Cloud**: cases/incidents, knowledge base, digital customer service.
- **CPQ (Configure-Price-Quote)**: product configuration rules, pricing/quoting workflows — often paired with Order Management on cross-pillar deals.
- **Depth-markers**: Application Composer custom object creation, sandbox testing before publish, page layout/field customization, integration to Order Management for quote-to-order.
- **Foundations cert**: 1Z0-1161 (CX Foundations Associate — entry tier, not deep expertise on its own).

## Platform / Technology (cuts across all pillars)
- **OCI (Oracle Cloud Infrastructure)**: underlying cloud for Fusion; relevant to technical/architect resumes doing PaaS extensions. Certs: 1Z0-1085 (Foundations), 1Z0-1072 (Architect Associate), 1Z0-997 (Architect Professional), 1Z0-1122 (AI Foundations).
- **OAC (Oracle Analytics Cloud)** / legacy **OBIEE**: separate from OTBI — OAC/OBIEE is enterprise BI across multiple data sources; OTBI is Fusion's embedded real-time reporting. A resume claiming "OTBI" work should show Fusion subject-area specifics; a resume claiming "OAC/OBIEE" should show RPD/semantic-model or cross-source BI work. Conflating the two = shallow.
- **APEX (Application Express)**: used for custom extensions on both EBS (via DB access) and Fusion (via ATP/ADW PaaS). Depth-marker: page/process/dynamic-action design, not just "used APEX."
- **JDeveloper / ADF**: EBS-era custom OAF page development tooling; largely legacy but legitimate for EBS-technical resumes pre-2015.
- **VBCS (Visual Builder Cloud Service)**: modern Fusion PaaS4SaaS UI extension tool, pairs with REST APIs and Redwood.
- **Integration depth-markers** (reinforcing technical-architecture.md): OIC adapter names (ERP Cloud Adapter, REST Adapter, FTP Adapter), connectivity agent for on-prem hybrid integration, BICC extract configuration.

## Scoring implication
Only load this file when the JD explicitly asks for CX, OAC/OBIEE, APEX, VBCS, or OCI architecture skills, or when a resume claims them and you need to judge depth. For pure Financials/SCM/HCM/PPM JDs, this file is not needed.
