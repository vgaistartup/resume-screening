# Supply Chain Management (SCM) Reference (EBS + Fusion)

## Procurement (P2P)
- **Covers**: requisition-to-pay: requisitions, POs, agreements, sourcing, supplier management, receiving.
- **EBS terms**: Purchasing (PO), iProcurement, Blanket Purchase Agreements (BPA), contract/planned POs, approval hierarchies (position vs supervisor), PO_HEADERS_ALL/PO_LINES_ALL, receiving open interface, Sourcing (auctions/RFQs), Supplier Portal (iSupplier), ASL (Approved Supplier List), sourcing rules.
- **Fusion terms**: Self Service Procurement, Purchasing, Sourcing (negotiations), Supplier Qualification Management, Supplier Portal, procurement BUs (service provider model), approval rules in BPM worklist, punchout catalogs, FBDI PO import.
- **Depth-markers**: BPA vs CPA distinction, requisition-to-PO autocreate, 2/3/4-way match config from the PO side, procurement agent access, negotiation award flows, supplier registration approval flows.

## Order Management (O2C)
- **EBS terms**: OM (ONT), order types/line types, processing constraints, defaulting rules, Advanced Pricing (QP: modifiers, qualifiers, price lists), ATP, pick release/ship confirm (WSH), RMA flows, OE_ORDER_HEADERS_ALL.
- **Fusion terms**: Order Management Cloud, orchestration processes, DOO (Distributed Order Orchestration heritage), Global Order Promising (GOP), Pricing (pricing strategies/segments/algorithms), fulfillment lines, pre-transformation rules, change management on orders.
- **Depth-markers**: orchestration process step customization, GOP sourcing rules + ATP rules, pricing algorithm extension, holds framework, drop ship + back-to-back flows.

## Inventory (INV)
- **Shared concepts**: item master, organizations, subinventories/locators, on-hand, transactions, counting.
- **EBS terms**: MTL_SYSTEM_ITEMS_B, item attributes/templates, min-max planning, move orders, cycle counting, IR-ISO (internal requisition–internal sales order), lot/serial control.
- **Fusion terms**: Product Hub / PIM data model, Internal Material Transfers (IMT), consigned inventory from supplier, back-to-back, min-max, FBDI item import, inventory organizations + cost organizations split.
- **Depth-markers**: item attribute control level (master vs org), transaction managers/interface stuck-transaction handling, reservation behavior, subinventory vs locator control.

## Cost Management
- **EBS**: standard vs average costing per org, cost elements, WIP accounting classes.
- **Fusion**: redesigned model — Cost Organizations, Cost Books, cost profiles, receipt accounting, landed cost. Claiming Fusion costing works "same as EBS" = shallow.
- **Depth-markers**: cost accounting distributions review, standard cost rollup/update, receipt accounting vs cost accounting split.

## Manufacturing
- **EBS**: Discrete (WIP, BOM, Routings), Process Manufacturing (OPM), MRP.
- **Fusion**: Manufacturing Cloud — work definitions, work orders, resource/operation transactions, dispatch list.
- **Depth-markers**: work definition vs BOM/routing mapping, backflush setup, OSP (outside processing), scrap/completion transactions.

## Planning
- **EBS**: ASCP (Advanced Supply Chain Planning), Demand Planning, collections.
- **Fusion**: Supply Chain Planning Cloud — Demand Management, Supply Planning, Planning Central, S&OP, Backlog Management; plan inputs/collections, planning measures.
- **Depth-markers**: collections troubleshooting, plan options tuning, forecast profiles, safety stock methods.

## WMS / Logistics
- **EBS WMS**: rules engine (putaway/picking rules), LPNs, tasks, mobile (MSCA).
- **Fusion WMS** = Oracle WMS Cloud (LogFire acquisition) — separate product; claiming it as "same as EBS WMS" = shallow.
- **OTM/GTM**: Transportation Management (shipments, rates, carrier), Global Trade (screening, licenses). Niche + specific = strong signal.

## SCM seniority calibration
- Junior: transaction testing, item setup entry, basic navigation.
- Mid: owned one flow end-to-end (P2P or O2C), wrote setup docs, ran CRP sessions for the flow.
- Senior: cross-flow integration (P2P+O2C+INV+Costing), conversion lead (items, on-hand, open POs/orders), interface design.
- Architect: multi-org/multi-country SCM design, orchestration/GOP architecture, EBS→Fusion SCM migration, planning architecture.
