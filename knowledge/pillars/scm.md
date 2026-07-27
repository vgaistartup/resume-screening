# Oracle Supply Chain Management Pillar (SCM)

## Core Modules & Functional Architecture
1. **Inventory (INV)**
   - **Key Entities**: Item Master Organization, Inventory Organizations, Subinventories, Locators.
   - **Concepts**: Item Cataloging, Unit of Measure (UOM) conversions, Cycle Counting, Physical Inventory, Min-Max Planning, Consigned Inventory.
   - **Tables**: `MTL_SYSTEM_ITEMS_B`, `MTL_MATERIAL_TRANSACTIONS`, `MTL_ITEM_LOCATIONS`.

2. **Purchasing (PO) / Self-Service Procurement**
   - **Key Entities**: Buyer, Supplier, Supplier Site, Purchase Agreements.
   - **Concepts**: Requisitions, Purchase Orders, Document Styles, Approval Groups, Encumbrance Accounting, Punchout Catalogs.
   - **Tables**: `PO_HEADERS_ALL`, `PO_LINES_ALL`, `PO_DISTRIBUTIONS_ALL`.

3. **Order Management (OM) / Order-to-Cash**
   - **Key Entities**: Price Lists, Discount Lists, Sales Orders, Shipping Methods.
   - **Concepts**: Orchestration Process, Price Engine, Fulfillment Lines, Drop Shipments, Back-to-Back orders, Shipping Execution.
   - **Tables**: `DOO_HEADERS_ALL`, `DOO_LINES_ALL`, `WSH_DELIVERY_DETAILS`.

## Advanced Depth Indicators
- Supply Chain Orchestration (SCO) rules and flow setup.
- Global Order Promising (GOP) allocation rules and sourcing.
- Item Structure configuration and Product Hub setup.
- Cost Management configurations (Standard, Actual, Average Costing setups).
- Integration with external WMS (Warehouse Management) and 3PL providers.
