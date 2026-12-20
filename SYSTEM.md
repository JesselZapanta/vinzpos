# Vinz POS — System Specification

**Vinz Itech Computer Store — POS & Inventory System**

A web-based point-of-sale and inventory system for a small computer store. **Current focus: inventory and POS only.** WiFi vendo operations are explicitly deferred to a later phase. The design prioritizes **database normalization** (1NF, 2NF, 3NF), data integrity, and a mobile-first cashier/technician experience.

---

## 1. Project Overview

| Item | Detail |
|------|--------|
| System name | Vinz POS |
| Business | Vinz Itech Computer Store |
| Purpose | Sell computer products at the counter, track stock in real time, and manage purchasing |
| Current scope | Inventory + POS (Phase 1) |
| Deferred | WiFi vendo operations, analytics dashboard, user-management UI |
| Currency | Philippine Peso (₱, PHP) |
| Deployment | Single small store, single branch (multi-branch is a future enhancement) |
| Primary users | Administrator, cashier, technician |

### Objectives

1. Record sales quickly and accurately at the counter (barcode/keyboard friendly).
2. Keep stock quantities correct through an auditable stock-movement ledger.
3. Manage products, categories, brands, suppliers, and purchase orders.
4. Support returns, refunds, and voided sales without corrupting history.
5. Provide sales, inventory valuation, low-stock, and stock-movement reports.
6. Enforce role-based access and a complete audit trail.
7. Keep the database fully normalized (3NF) to avoid redundancy and update anomalies.

---

## 2. Scope

### In scope

- Authentication and user/role management
- Product catalog (products, categories, brands, suppliers)
- Inventory ledger, stock adjustments, low-stock monitoring
- Purchase orders and stock receiving
- Point of Sale (cart, discounts, payments, receipt)
- Sales history, returns/refunds, void sales
- Dashboard and reports (sales, inventory, low stock, stock movements)
- Store settings (tax, receipt details, document prefixes)

### Out of scope (v1)

- **WiFi vendo operations** (units, sites, maintenance, collections) — deferred to a later phase; no vendo tables, routes, pages, or seeders in Phase 1
- Multi-branch / warehouse transfers
- Customer accounts, loyalty points, store credit
- Online storefront / e-commerce
- Payroll, accounting, full general ledger
- Offline-first sync
- Supplier portal
- Serial-number and warranty tracking for store products (planned later — see §16)
- IoT/remote vendo monitoring
- Internet subscriber/plan billing

---

## 3. Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Laravel 13 (PHP 8.3) |
| Auth | Laravel Fortify (login, password reset, 2FA, passkeys) |
| Frontend | Inertia.js v3 + React 19 (TypeScript, `.tsx`) |
| Styling | Tailwind CSS v4 |
| UI components | shadcn/ui (Radix primitives) |
| Icons | lucide-react |
| Routing helpers | Laravel Wayfinder (`@/actions`, `@/routes`) |
| Database | MySQL 8 / MariaDB (SQLite acceptable for local development) |
| Build | Vite (`vp`) |
| Tests | Pest 4 |

### Conventions

- Inertia monolith: controllers return `Inertia::render()`, no separate SPA API for internal screens.
- Optional versioned JSON endpoints (`/api/v1/...`) only for future external integrations (e.g., barcode scanner app).
- Money is stored as `decimal(12,2)` and handled with decimal casts — never floats.
- All multi-table writes (checkout, receiving, returns) run inside a database transaction with row locking.
- Routes use named routes + Wayfinder; no hardcoded URLs in React.
- UI is mobile-first at every screen (base styles for ~375px, enhanced at `sm:` / `md:` / `lg:`).

---

## 4. User Roles & Permissions

Users are created by an admin. Public registration is disabled (the starter kit's register page is removed or guarded).

### Roles

| Role | Slug | Description |
|------|------|-------------|
| Administrator | `admin` | Full access, including users, settings, voids, reports |
| Cashier | `cashier` | POS, own sales, returns |
| Technician | `technician` | Product catalog, suppliers, purchase orders, and stock adjustments |

### Permission matrix

| Capability | Admin | Cashier | Technician |
|------------|:-----:|:-------:|:----------:|
| Access dashboard | ✅ | ✅ | ✅ |
| Use POS / create sale | ✅ | ✅ | ❌ |
| View all sales | ✅ | ❌ (own only) | ❌ |
| View own sales | ✅ | ✅ | ❌ |
| Process return | ✅ | ✅ | ❌ |
| Void sale | ✅ | ❌ | ❌ |
| Manage products / categories / brands | ✅ | ❌ | ✅ |
| View products (read) | ✅ | ✅ | ✅ |
| Manage suppliers | ✅ | ❌ | ✅ |
| Create/receive purchase orders | ✅ | ❌ | ✅ |
| Stock adjustments | ✅ | ❌ | ✅ |
| View stock movements | ✅ | ❌ | ✅ |
| View reports | ✅ | ✅ (sales) | ✅ (inventory) |
| Manage users & roles | ✅ | ❌ | ❌ |
| Manage store settings | ✅ | ❌ | ❌ |

Enforcement: Laravel Policies + role middleware on every route group; UI hides unauthorized navigation and actions.

---

## 5. Functional Modules

### 5.1 Authentication & User Management

- Login with email + password (Fortify, already installed).
- Optional 2FA and passkeys for admin accounts.
- Password reset via email; password confirmation for sensitive settings.
- No public registration; admins create users with name, email, role, temporary password.
- Admin can deactivate users (`is_active = false`); inactive users cannot log in.
- User profile/settings pages from the starter kit are retained.
- Sessions are database-backed; login throttling enabled.

**Acceptance criteria**

- Inactive user cannot authenticate.
- Cashier cannot reach admin/inventory routes (403).
- Technician cannot access POS or sales routes.
- Admin can create, edit, deactivate users and reset passwords.

### 5.2 Dashboard

- Today's sales total, transaction count, and average sale.
- Low-stock list (products where stock ≤ reorder level).
- Recent sales (last 10) and recent stock movements.
- Quick actions: New Sale, Add Product, Receive Stock.
- Date-range selector for sales summaries (default: today).

> Phase 1 keeps the dashboard simple: sales summary, low stock, and quick actions. Charts and deeper analytics are deferred.

### 5.3 Computer Store Inventory

#### Products

- CRUD with SKU (unique), optional barcode (unique), name, category, brand, unit, cost price, selling price, reorder level, description, active flag.
- Search by name/SKU/barcode; filter by category, brand, active status, low stock.
- Stock quantity is **read-only** on the product page and derived from the ledger.
- `selling_price` is set manually and never changes automatically when stock is received. Because v1 uses product-level pricing, editing it applies the new price to all remaining stock.
- `cost_price` is the latest known unit cost, kept for pricing/margin reference. Each delivery's actual cost is stored on its own `stock_movements.unit_cost`; its selling price at receipt is stored on `stock_movements.unit_price`.
- Products are never hard-deleted once used in sales; deactivate instead.

#### Categories & Brands

- Simple CRUD lookup tables (name unique, optional description, active flag).
- Cannot delete a category/brand that has products; deactivate instead.

#### Suppliers

- CRUD: name, contact person, phone, email, address, notes, active flag.

#### Stock Movements (ledger)

- Immutable record of every stock change: purchase receipt, sale, return, adjustment in/out, opening stock.
- Fields: product, type, signed quantity, unit cost (actual cost per unit for that receipt), unit price (selling price captured for that batch), reference document, user, notes, occurred at.
- `unit_cost` is a historical snapshot; old movements are never revalued when later deliveries cost more or less.
- Manual stock adjustment requires a reason/note and is recorded as `adjustment_in` or `adjustment_out`.
- Current stock = `SUM(quantity)` over all movements for the product.
- Filterable by product, type, user, date range.

#### Purchase Orders

- Create PO for a supplier with multiple line items (product, quantity, unit cost).
- Statuses: `draft` → `ordered` → `received`; or `cancelled`.
- Receiving a PO creates one `purchase_receipt` stock movement per line, sets `received_at`, captures the current `selling_price` on the batch, and optionally updates the product's latest cost (`cost_price`). Later price edits never revalue stock already on hand.
- PO totals are computed from line items (never stored redundantly).

### 5.4 Point of Sale

- Product search by name/SKU/barcode; barcode input auto-adds the exact match to the cart.
- Category quick filters and product tiles with price and available stock.
- Cart supports quantity +/- , remove, line discount, order-level discount.
- Real-time totals: subtotal, discounts, tax (per store settings), grand total.
- Checkout requires full payment; supports split payments across methods (cash, GCash, Maya, card, bank transfer).
- Cash payment shows change due; non-cash requires an optional reference number.
- On checkout: create sale, sale items, payments, and stock movements in **one transaction**; decrement stock.
- Insufficient stock blocks checkout with a clear message and highlights the affected line.
- Successful checkout shows a printable receipt (browser print / PDF-ready layout).
- Cart persists in browser storage until completed or cleared (protects against accidental reload).

### 5.5 Sales, Receipts, Returns & Voids

- Sales list with date range, cashier, invoice number, status, total; cashiers see only their own sales.
- Sale detail shows items, payments, totals, cashier, and receipt.
- Receipt: store header, invoice number, date/time, cashier, items with unit price and quantity, discounts, tax, total, payments, change, footer message.
- **Return**: select a completed sale, choose items and quantities (≤ sold − already returned), reason, refund method; creates a return document, refund record, and positive stock movements.
- **Void** (admin only): allowed only for sales with no returns; marks the sale `voided` and reverses stock via movements. Financial totals remain visible for audit.
- Sales are immutable: no editing of completed sales. Corrections are void + new sale.
- Sales, payments, returns, and their stock movements are **retained permanently** — voiding changes status only and never deletes rows.
- A receipt can be rebuilt at any time from `sales` + `sale_items` + `payments` (plus `returns` where applicable).

### 5.6 Reports

| Report | Contents |
|--------|----------|
| Sales summary | Gross sales, discounts, tax, net, transaction count by day/range |
| Sales by product | Units sold, revenue, FIFO cost and margin per product/category |
| Sales by cashier | Transactions and totals per cashier |
| Inventory valuation | FIFO lot value: `SUM(quantity per batch) × batch unit_cost`, plus on-hand × `selling_price`. |
| Low stock | Products at or below reorder level |
| Stock movement history | Ledger filtered by date/product/type |
| Returns | Returns and refund totals by date range |

Reports are filterable by date range and exportable to CSV. Heavy reports are paginated/aggregated in SQL, not in PHP.

All figures above are computed with SQL aggregates over the operational tables (`sales`, `sale_items`, `payments`, `returns`, `return_items`, `stock_movements`). **No report-only tables or duplicated totals exist in v1.** Voided sales are excluded from net sales but stay visible for audit; returns reduce net sales using `return_items.line_refund`. If a report becomes slow at scale, add a derived cache/read model that can be rebuilt from these tables — never a second source of truth.

### 5.7 Store Settings

Single settings record managed by the admin:

- Store name, address, phone, email, TIN
- Currency (default PHP)
- Tax rate (default 12%) and whether prices are tax-inclusive
- Receipt footer text
- Invoice prefix (default `INV`) and return prefix (default `RET`)

---

## 6. Database Design (Normalization Focus)

### 6.1 Design principles

1. **1NF** — every column holds a single atomic value; no comma-separated lists, no repeating groups. Payments, sale lines, PO lines, and return lines each live in their own tables.
2. **2NF** — every non-key column depends on the whole primary key. Junction/line tables use a surrogate `id` plus a unique constraint on their natural key (e.g., `purchase_order_id + product_id`).
3. **3NF** — no transitive dependencies. Lookup data (roles, categories, brands, suppliers) is referenced by foreign key, never copied as text. Master data is not duplicated across tables.
4. **Ledger over counters** — stock quantity is derived from `stock_movements`; it is not stored on `products`.
5. **Controlled, write-once snapshots** — financial snapshots on sale lines (product name, SKU, unit price) and document totals are intentional historical facts. They are written once and never updated when master data changes, so they cannot cause update anomalies. Master data stays in 3NF; these snapshots are the only intentional redundancy.
6. **Referential integrity** — foreign keys with deliberate `restrict` / `cascade` behavior; deletes are avoided in favor of `is_active` flags or status values.

### 6.2 Entity-relationship diagram

```mermaid
erDiagram
    roles ||--o{ users : assigns
    categories ||--o{ products : classifies
    brands |o--o{ products : brands
    suppliers ||--o{ purchase_orders : fulfills
    users ||--o{ purchase_orders : creates
    purchase_orders ||--|{ purchase_order_items : contains
    products ||--o{ purchase_order_items : ordered
    products ||--o{ stock_batches : batches
    stock_batches ||--o{ stock_movements : moves
    users |o--o{ stock_movements : records
    users ||--o{ sales : cashes
    customers |o--o{ sales : bills
    sales ||--|{ sale_items : contains
    products ||--o{ sale_items : sold
    sales ||--|{ payments : tendered_by
    sales ||--o{ returns : refunds
    users ||--o{ returns : processes
    returns ||--|{ return_items : contains
    sale_items ||--o{ return_items : returned_from
    service_types ||--o{ service_jobs : classifies
    customers ||--o{ service_jobs : requests
    users ||--o{ service_jobs : creates
    service_jobs ||--o{ service_job_assignments : assigned_to
    users ||--o{ service_job_assignments : technician
    users ||--o{ service_job_assignments : assigns
    service_jobs ||--o{ service_job_items : uses
    products ||--o{ service_job_items : consumed_as
    users ||--o{ service_job_items : records
    service_job_items |o--o{ stock_movements : consumes
    service_jobs ||--o{ service_invoices : billed_on
    users ||--o{ service_invoices : issues
    users |o--o{ service_invoices : voids
    service_invoices ||--|{ service_invoice_items : contains
    service_job_items |o--o{ service_invoice_items : referenced_by
```

### 6.3 Tables

#### `roles`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| name | varchar(50) | unique, not null |
| slug | varchar(50) | unique, not null (`admin`, `cashier`, `technician`) |
| description | varchar(255) | nullable |
| timestamps | | |

Seeded rows: Administrator, Cashier, Technician.

#### `users` (extends existing table)

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| role_id | bigint unsigned | FK → roles.id, restrict, not null |
| name | varchar(255) | not null |
| email | varchar(255) | unique, not null |
| email_verified_at | timestamp | nullable |
| password | varchar(255) | not null |
| is_active | boolean | default true |
| remember_token | varchar(100) | nullable |
| two_factor_* | | existing Fortify columns |
| timestamps | | |

Existing `passkeys`, `sessions`, `password_reset_tokens`, `cache`, and `jobs` tables are retained.

#### `categories`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| name | varchar(100) | unique, not null |
| description | varchar(255) | nullable |
| is_active | boolean | default true |
| timestamps | | |

#### `brands`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| name | varchar(100) | unique, not null |
| description | varchar(255) | nullable |
| is_active | boolean | default true |
| timestamps | | |

#### `suppliers`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| name | varchar(150) | not null |
| contact_person | varchar(150) | nullable |
| phone | varchar(30) | nullable |
| email | varchar(150) | nullable |
| address | text | nullable |
| notes | text | nullable |
| is_active | boolean | default true |
| timestamps | | |

#### `products`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| sku | varchar(50) | unique, not null |
| barcode | varchar(100) | unique, nullable |
| name | varchar(200) | not null, indexed |
| category_id | bigint unsigned | FK → categories.id, restrict, not null |
| brand_id | bigint unsigned | FK → brands.id, restrict, nullable |
| description | text | nullable |
| unit | varchar(20) | default `pc` |
| cost_price | decimal(12,2) | not null, ≥ 0 |
| selling_price | decimal(12,2) | not null, > 0 |
| reorder_level | unsigned int | default 0 |
| is_active | boolean | default true |
| timestamps | | |

> `stock_quantity` is intentionally **absent** — see §6.4.
>
> `cost_price` is the latest known unit cost (a reference for pricing and margin). `selling_price` is the current counter price for **new receipts** and changes only when an admin edits the product. Old sold batches keep their captured `stock_movements.unit_price`; when editing a product, the admin can tick **Update unsold stock price** to reprice all open batches, or edit each open batch price individually. `sale_items` snapshots the exact price charged.

#### `stock_movements`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| product_id | bigint unsigned | FK → products.id, restrict, not null |
| user_id | bigint unsigned | FK → users.id, restrict, nullable (system entries) |
| type | enum | `opening`, `purchase_receipt`, `sale`, `return`, `adjustment_in`, `adjustment_out`, `void_reversal` |
| quantity | integer | signed, not zero (positive = in, negative = out) |
| unit_cost | decimal(12,2) | nullable (purchase receipts) |
| unit_price | decimal(12,2) | nullable; selling price captured for the batch |
| batch_id | bigint unsigned | FK → stock_movements.id, nullable; self-link for receipts, lot reference for later movements |
| sale_item_id | bigint unsigned | FK → sale_items.id, nullable; sale line that consumed/restored the lot |
| reference_type | varchar(50) | nullable (e.g., `purchase_order`, `sale`, `return`) |
| reference_id | bigint unsigned | nullable |
| notes | varchar(255) | nullable |
| occurred_at | timestamp | default now, indexed |
| timestamps | | |

Indexes: `(product_id, occurred_at)`, `(reference_type, reference_id)`, `type`, `(product_id, batch_id)`, `sale_item_id`.

#### `purchase_orders`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| po_number | varchar(30) | unique, not null |
| supplier_id | bigint unsigned | FK → suppliers.id, restrict, not null |
| user_id | bigint unsigned | FK → users.id, restrict, not null |
| status | enum | `draft`, `ordered`, `received`, `cancelled` (default `draft`) |
| ordered_at | timestamp | nullable |
| received_at | timestamp | nullable |
| notes | text | nullable |
| timestamps | | |

#### `purchase_order_items`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| purchase_order_id | bigint unsigned | FK → purchase_orders.id, cascade |
| product_id | bigint unsigned | FK → products.id, restrict |
| quantity | unsigned int | not null, > 0 |
| unit_cost | decimal(12,2) | not null, ≥ 0 |
| timestamps | | |

Unique: `(purchase_order_id, product_id)`. No stored line total — computed as `quantity × unit_cost`.

#### `sales`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| invoice_number | varchar(30) | unique, not null |
| cashier_id | bigint unsigned | FK → users.id, restrict, not null |
| status | enum | `completed`, `voided` (default `completed`) |
| subtotal | decimal(12,2) | not null |
| discount_total | decimal(12,2) | default 0 |
| tax_total | decimal(12,2) | default 0 |
| total | decimal(12,2) | not null |
| notes | varchar(255) | nullable |
| sold_at | timestamp | not null, indexed |
| timestamps | | |

#### `sale_items`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| sale_id | bigint unsigned | FK → sales.id, cascade |
| product_id | bigint unsigned | FK → products.id, restrict, not null |
| product_name | varchar(200) | not null (snapshot) |
| sku | varchar(50) | not null (snapshot) |
| quantity | unsigned int | not null, > 0 |
| unit_price | decimal(12,2) | not null (snapshot) |
| discount_amount | decimal(12,2) | default 0 |
| line_total | decimal(12,2) | not null |
| timestamps | | |

#### `payments`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| sale_id | bigint unsigned | FK → sales.id, cascade |
| method | enum | `cash`, `gcash`, `maya`, `card`, `bank_transfer` |
| amount | decimal(12,2) | not null, > 0 |
| reference_number | varchar(100) | nullable (required for non-cash) |
| timestamps | | |

Paid amount = `SUM(payments.amount)`; change = paid − total (computed, not stored).

#### `returns`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| return_number | varchar(30) | unique, not null |
| sale_id | bigint unsigned | FK → sales.id, restrict, not null |
| user_id | bigint unsigned | FK → users.id, restrict, not null |
| reason | text | not null |
| total_refund | decimal(12,2) | not null |
| returned_at | timestamp | not null |
| timestamps | | |

#### `return_items`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| return_id | bigint unsigned | FK → returns.id, cascade |
| sale_item_id | bigint unsigned | FK → sale_items.id, restrict, not null |
| quantity | unsigned int | not null, > 0 |
| line_refund | decimal(12,2) | not null (immutable snapshot) |
| timestamps | | |

Unique: `(return_id, sale_item_id)`. Product is reached through `sale_item_id` — no duplicated `product_id`. The unit refund is the original `sale_items.unit_price`; it is not copied again into this table.

#### `document_sequences`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| document_type | varchar(20) | `invoice`, `return`, `purchase_order` |
| period | varchar(8) | `YYYYMMDD` |
| last_number | unsigned int | default 0 |
| timestamps | | |

Unique: `(document_type, period)`. Used to generate gapless document numbers safely under concurrency.

#### `store_settings`

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint unsigned | PK |
| store_name | varchar(150) | not null |
| address | text | nullable |
| phone | varchar(30) | nullable |
| email | varchar(150) | nullable |
| tin | varchar(30) | nullable |
| currency | varchar(3) | default `PHP` |
| tax_rate | decimal(5,2) | default 12.00 |
| prices_include_tax | boolean | default true |
| receipt_footer | varchar(255) | nullable |
| invoice_prefix | varchar(10) | default `INV` |
| return_prefix | varchar(10) | default `RET` |
| timestamps | | |

Single row enforced in application code (update-or-create on id = 1).

### 6.4 Normalization notes & justified decisions

| Concern | Decision | Rationale |
|---------|----------|-----------|
| Stock quantity on product | Not stored; derived from `stock_movements` | Eliminates dual-source-of-truth anomaly; every change is auditable |
| Cost of stock on hand | Per-receipt `stock_movements.unit_cost` with `batch_id`; `products.cost_price` is the latest cost reference | Preserves each delivery's cost; FIFO batches are derived from the ledger, not stored twice |
| Selling price of stock | Per-receipt `stock_movements.unit_price`; `products.selling_price` is the current price for new receipts | Old stock keeps its price when the product is repriced; mixed-price sales split into price tiers |
| Category/brand names on product | Only FK ids | Avoids transitive dependency and update anomalies (3NF) |
| Supplier details on PO | Only `supplier_id` | Supplier master data lives in one place |
| Payments | Separate `payments` table | Removes repeating payment columns from `sales` (1NF); supports split payments |
| Sale/PO line totals | Stored on `sale_items` only for sales; PO totals computed | Sale line totals are immutable financial snapshots required for receipts |
| Product name/SKU/price on sale item | Snapshotted | Historical fact: a receipt must show what was sold at that moment, even if the product is renamed or repriced |
| Return product reference | Via `sale_item_id` | Avoids duplicating product/price facts already captured by the sale line |
| Invoice totals | Stored on `sales` | Immutable financial record; totals are validated against line items inside the transaction |
| Document numbers | `document_sequences` table | Race-free sequential numbering without `MAX()+1` scans |
| Deletes | Soft state via `is_active` / status | Preserves referential history; avoids orphaned transactions |
| Receipt reproduction | Rebuilt from `sales`, `sale_items`, and `payments`; snapshots are write-once | Full receipt history without mutable duplication; snapshots cannot cause update anomalies |
| Reporting | SQL aggregates over operational tables; no report tables | Single source of truth; no stale summary rows to maintain |

### 6.5 3NF, receipts & reporting retention

- **Normal form:** master data is in 3NF. Every non-key column depends on its table's key, and lookup data (roles, categories, brands, suppliers) is referenced by foreign key — never copied as mutable text. The only redundancy is the write-once financial snapshots listed in §6.4, kept for receipt fidelity.
- **Write-once snapshots:** `sale_items` copies the product name, SKU, and unit price at sale time; `sale_items.line_total`, `sales` totals, `return_items.line_refund`, and `returns.total_refund` are write-once financial facts. They are never updated, so they create no update anomalies. They exist so a reprinted receipt matches the original after product renames or price changes.
- **No duplicated receipt table:** a receipt is a view over `sales` + `sale_items` + `payments` (+ `returns` when applicable). Do not store rendered receipt HTML/JSON as a second source of truth.
- **Retention:** sales, sale items, payments, returns, return items, and stock movements are never hard-deleted. Voids and returns add state or rows; history stays auditable.
- **Receipt identity:** the receipt body is rebuilt from the sale records, while the store header/footer comes from `store_settings`. If exact historical store details are legally required, add a versioned `store_setting_versions` table and reference its id from `sales` — still normalized, no per-sale text copies.
- **Performance:** reports are aggregated in SQL and paginated. Add reporting indexes (`sales(status, sold_at)`, `sale_items(product_id)`, `payments(sale_id, method)`) as volume grows. If needed, a rebuildable derived cache may be added; it is never the source of truth.

---

## 7. Business Rules & Workflows

### 7.1 Checkout (atomic)

1. Validate cart: at least one item, positive quantities, active products, prices from the database (never trust client prices).
2. Begin transaction; lock the affected product rows / stock aggregates (`lockForUpdate`).
3. Verify `available = SUM(stock_movements.quantity) ≥ requested` for every line; abort with a per-product error otherwise.
4. Compute line totals, line discounts, order discount, tax per settings, and grand total (round half-up at 2 decimals).
5. Generate `invoice_number` from `document_sequences` inside the transaction.
6. Insert `sales`, `sale_items` (with snapshots), and one or more `payments`.
7. Insert negative `stock_movements` of type `sale` for each FIFO batch consumed by each line, with `batch_id` and `sale_item_id`.
8. Verify `SUM(payments.amount) ≥ total`; commit; return the receipt payload.

Failure at any step rolls back everything — no partial sales, no partial stock changes.

### 7.2 Purchase order receiving

1. PO must be `ordered` (or `draft` promoted to `ordered` first).
2. Begin transaction; for each line insert a `purchase_receipt` movement with signed positive quantity and `unit_cost`.
3. Optionally update `products.cost_price` to the latest received cost. This is a reference only — never change `selling_price` and never rewrite earlier movements.
4. Set PO `status = received`, `received_at = now()`; commit.
5. A received PO cannot be received twice or edited.

### 7.3 Returns

1. Sale must be `completed` and not fully returned.
2. Per line: `returnable = sold_quantity − SUM(previous return quantities)`.
3. Refund uses the original `sale_items.unit_price` (not the current product price).
4. Begin transaction; insert `returns` + `return_items`, insert positive `return` stock movements, record refund method/reference; commit.
5. Return totals are validated against line refunds.

### 7.4 Void sale (admin only)

1. Sale must be `completed` and have no returns.
2. Begin transaction; set `status = voided`; insert `void_reversal` movements restoring stock; commit.
3. Voided sales remain visible in history and reports but are excluded from net sales.

### 7.5 Stock adjustment

- Technician/admin selects a product, direction (in/out), quantity, and a mandatory reason.
- Recorded as `adjustment_in` / `adjustment_out`; out-adjustments cannot take stock below zero.
- Every adjustment appears in the movement ledger with the acting user.

### 7.6 Document numbering

Format: `{PREFIX}-{YYYYMMDD}-{0001}` (e.g., `INV-20261124-0001`, `RET-20261124-0001`). Sequence resets daily and is generated under a row lock in the same transaction as the document. Document types: invoice, return, purchase order.

### 7.7 Money & tax

- All monetary values: `decimal(12,2)`, PHP.
- Tax rate from `store_settings`; if `prices_include_tax`, tax is extracted from the total, otherwise added on top.
- Discounts: line-level fixed amount and order-level fixed/percentage, applied before tax.
- Round each line to 2 decimals, then sum; never accumulate float error.

---

## 8. Application Architecture

### 8.1 Backend structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── DashboardController.php
│   │   ├── PosController.php
│   │   ├── SaleController.php
│   │   ├── ReturnController.php
│   │   ├── ProductController.php
│   │   ├── CategoryController.php
│   │   ├── BrandController.php
│   │   ├── SupplierController.php
│   │   ├── PurchaseOrderController.php
│   │   ├── StockMovementController.php
│   │   ├── ReportController.php
│   │   ├── UserController.php
│   │   └── StoreSettingController.php
│   ├── Requests/            # Form Requests per write action
│   └── Middleware/          # existing + EnsureUserIsActive
├── Models/
│   ├── Role.php  User.php
│   ├── Category.php  Brand.php  Supplier.php  Product.php
│   ├── StockMovement.php
│   ├── PurchaseOrder.php  PurchaseOrderItem.php
│   ├── Sale.php  SaleItem.php  Payment.php
│   ├── ReturnDocument.php  ReturnItem.php
│   ├── DocumentSequence.php
│   └── StoreSetting.php
├── Policies/                # SalePolicy, ProductPolicy, UserPolicy, ...
├── Actions/                 # CheckoutAction, ReceivePurchaseOrderAction, ProcessReturnAction, VoidSaleAction
└── Services/                # DocumentNumberService, StockService, TaxCalculator
```

- **Actions** own multi-step transactional workflows; controllers stay thin.
- **Form Requests** validate every write; **Policies** authorize every action.
- **API Resources** are used only for the optional `/api/v1` endpoints.
- Eloquent relationships, route model binding, and eager loading prevent N+1 queries.

### 8.2 Frontend structure

```
resources/js/
├── pages/
│   ├── dashboard.tsx
│   ├── pos/index.tsx
│   ├── products/index.tsx
│   ├── categories/index.tsx
│   ├── brands/index.tsx
│   ├── suppliers/index.tsx
│   ├── purchase-orders/{index,create,show}.tsx
│   ├── stock-movements/index.tsx
│   ├── sales/{index,show}.tsx
│   ├── returns/index.tsx
│   ├── reports/{sales,inventory,low-stock}.tsx
│   ├── users/index.tsx
│   └── settings/store.tsx
├── components/
│   ├── pos/          # product-grid, cart-sheet, payment-dialog, receipt
│   ├── products/     # product-form-dialog, stock-badge
│   ├── data-table.tsx
│   └── ui/           # shadcn components
├── layouts/          # app-layout, auth-layout
└── routes/ actions/  # Wayfinder-generated
```

### 8.3 Route map (web / Inertia)

| Method | URI | Name | Access |
|--------|-----|------|--------|
| GET | `/dashboard` | dashboard | all roles |
| GET | `/pos` | pos.index | admin, cashier |
| POST | `/sales` | sales.store | admin, cashier |
| GET | `/sales` | sales.index | admin, cashier (scoped) |
| GET | `/sales/{sale}` | sales.show | admin, owner cashier |
| GET | `/sales/{sale}/receipt` | sales.receipt | admin, owner cashier |
| POST | `/sales/{sale}/void` | sales.void | admin |
| GET | `/returns` | returns.index | admin, cashier |
| POST | `/sales/{sale}/returns` | returns.store | admin, cashier |
| GET | `/products` | products.index | all roles (read), write: admin/technician |
| POST/PATCH/DELETE | `/products...` | products.* | admin, technician |
| Resource | `/categories` | categories.* | admin, technician |
| Resource | `/brands` | brands.* | admin, technician |
| Resource | `/suppliers` | suppliers.* | admin, technician |
| Resource | `/purchase-orders` | purchase-orders.* | admin, technician |
| POST | `/purchase-orders/{po}/receive` | purchase-orders.receive | admin, technician |
| GET | `/stock-movements` | stock-movements.index | admin, technician |
| POST | `/stock-movements/adjust` | stock-movements.adjust | admin, technician |
| GET | `/reports/sales` | reports.sales | admin, cashier |
| GET | `/reports/inventory` | reports.inventory | admin, technician |
| GET | `/reports/low-stock` | reports.low-stock | admin, technician |
| Resource | `/users` | users.* | admin |
| GET/PATCH | `/settings/store` | settings.store.* | admin |

Optional JSON endpoints for future integrations:

| Method | URI | Purpose |
|--------|-----|---------|
| GET | `/api/v1/products/search?q=` | Barcode/name lookup for external scanners |
| GET | `/api/v1/products/barcode/{code}` | Exact barcode lookup |

Both are authenticated via session or Sanctum tokens and return API Resources.

---

## 9. UI/UX Requirements (Mobile-First)

### Global

- Base layout designed for 375px; enhance at `sm` (640), `md` (768), `lg` (1024), `xl` (1280).
- Navigation: bottom tab bar on mobile (Dashboard, POS, Inventory, Reports, More), collapsible sidebar from `lg`.
- All tap targets ≥ 44×44px; primary POS actions in thumb reach.
- Tables become stacked cards below `md`; wide tables scroll horizontally with `overflow-x-auto`.
- Forms use shadcn `Input`, `Select`, `Label`, `Textarea`; validation errors inline.
- Dialogs on mobile render as bottom sheets (`Drawer`); desktop uses `Dialog`.
- Skeletons for deferred/loading data; `sonner` toasts for success/error.

### POS screen

- **Mobile**: search bar on top, category chips, 2-column product grid, sticky bottom cart bar showing item count + total, tap to open full-height cart drawer, checkout opens a payment drawer.
- **Desktop**: product grid left (60–65%), persistent cart panel right, payment dialog centered.
- Barcode input auto-focuses on load; scanning adds the product and clears the field.
- Quantity steppers, line remove, discount controls; totals always visible.
- Stock badge per tile (`In stock`, `Low`, `Out`); out-of-stock tiles disabled.
- Checkout button disabled until cart is valid; large, high-contrast, bottom-anchored on mobile.
- Receipt view optimized for 80mm thermal width and browser print.

### Inventory screens

- Product list: search, filters (category, brand, status, low stock), pagination, quick edit.
- Product form: sectioned (Basic info, Pricing, Stock settings) with clear required markers.
- Purchase order: line-item editor with product picker, quantity, cost, running total.
- Stock movement ledger: filter bar, signed quantity color coding (green in, red out), reference links.

### Accessibility

- Keyboard navigation for POS (search → results → cart → checkout).
- Sufficient color contrast; status conveyed by text/icon, not color alone.
- Focus states on all interactive elements; `aria-label` on icon-only buttons.

---

## 10. Validation Rules (summary)

| Entity | Rules |
|--------|-------|
| User | name required; email unique + valid; role exists; password ≥ 8 + confirmed (creation) |
| Category / Brand | name required, unique, ≤ 100 chars |
| Supplier | name required; email valid if present |
| Product | sku required unique; barcode unique if present; name required; category exists; brand exists if present; cost ≥ 0; selling > 0; reorder ≥ 0 |
| Purchase order | supplier exists; ≥ 1 line; each quantity > 0; unit cost ≥ 0; no duplicate product lines |
| Stock adjustment | product exists; quantity > 0; direction valid; reason required; out-adjustment cannot exceed stock |
| Sale | ≥ 1 item; quantity > 0; product active; stock sufficient; payments sum ≥ total; non-cash reference required |
| Return | sale completed; quantities ≤ returnable; reason required; refund method valid |
| Store settings | tax rate 0–100; currency 3 chars; prefixes required |

Server-side validation is authoritative; client-side mirrors it for UX only.

---

## 11. Security & Audit

- Fortify authentication, throttled login, optional 2FA/passkeys.
- Role + policy authorization on every route; inactive users blocked by middleware.
- CSRF protection (Inertia), escaped output, parameterized queries via Eloquent.
- No client-supplied prices/totals trusted — recomputed server-side.
- Checkout/receive/return/void wrapped in transactions with row locks.
- Audit trail: `stock_movements` (who, when, why), sales/cashier links, returns users, and void actor.
- Sales, receipts, payments, returns, and stock movements are immutable and retained; corrections use void/return records, never destructive edits.
- Database backups scheduled; sensitive config in `.env` only.
- Receipts and reports never expose password/token fields (model `$hidden`).

---

## 12. Seed Data

| Seeder | Contents |
|--------|----------|
| RoleSeeder | Administrator, Cashier, Technician |
| UserSeeder | 1 admin, 1 cashier, 1 technician (known dev credentials) |
| CategorySeeder | Laptops, Desktops, Monitors, Keyboards & Mice, Storage, Memory, Power Supplies, Cables & Adapters, Networking, Peripherals |
| BrandSeeder | Common brands (e.g., ASUS, Acer, Lenovo, HP, Dell, Logitech, Kingston, Samsung, TP-Link) |
| SupplierSeeder | 2–3 sample suppliers |
| ProductSeeder | ~25 realistic products with SKU, barcode, cost/selling price, reorder level |
| OpeningStockSeeder | `opening` stock movements for seeded products |
| StoreSettingSeeder | Vinz Itech store profile, 12% tax, PHP |

Development credentials are documented in the seeder only; production seeding creates no default passwords.

---

## 13. Testing Strategy

Feature tests (Pest) covering the risky paths:

1. **Auth/roles** — inactive user blocked; cashier forbidden from admin/inventory routes; technician forbidden from POS; guest redirected.
2. **Checkout** — creates sale + items + payments + movements; totals correct; invoice sequential; stock decremented; rollback on insufficient stock; concurrent sales do not oversell (lock test).
3. **Payments** — split payments accepted; underpayment rejected; change computed correctly.
4. **Purchase orders** — receive creates movements once; cannot receive twice; cost price update.
5. **Returns** — quantity limits enforced; stock restored; refund uses original price; over-return rejected.
6. **Void** — admin-only; stock restored; sale excluded from net totals; blocked when returns exist.
7. **Products** — unique SKU/barcode; validation; deactivation prevents sale.
8. **Reports** — date-range totals match seeded sales; low-stock threshold correct.
9. **Settings** — tax-inclusive vs exclusive calculation.
10. **Normalization integrity** — stock equals sum of ledger; renaming a category does not alter historical sale snapshots.

Frontend checks: `npm run types:check`, `npm run build`, and manual verification at 320px/375px/768px/1280px.

---

## 14. Build Roadmap

| Phase | Deliverable |
|-------|-------------|
| 1. Foundation | Roles + users, active-user middleware, policies, app layout/navigation, store settings, seeders |
| 2. Catalog | Categories, brands, suppliers, products CRUD + search/filters |
| 3. Inventory core | Stock movement ledger, stock service, adjustments, opening stock |
| 4. Purchasing | Purchase orders CRUD, receiving flow, cost updates |
| 5. POS | Product search/grid, cart, discounts, tax, payments, checkout transaction, receipt |
| 6. Post-sale | Sales history/detail, returns, void sale |
| 7. Reporting | Dashboard KPIs, sales/inventory/low-stock reports, CSV export |
| 8. Hardening | Feature tests, authorization audit, mobile QA, performance (indexes, eager loading), Pint/PHPStan, build |

**Phase 1 stops here.** WiFi vendo operations (units, sites, maintenance, collections) are a later phase and must not be started until inventory + POS are complete, tested, and signed off.

Definition of done per phase: routes + policies + validation + UI (mobile-first) + feature tests + `npm run build` passing.

---

## 15. Non-Functional Requirements

| Area | Target |
|------|--------|
| Performance | Product search < 200ms at 2,000 products; POS checkout < 500ms; stock receiving < 500ms |
| Availability | Single-store deployment; nightly DB backup |
| Data integrity | All financial/stock writes transactional; FKs enforced |
| Scalability | Indexed FKs, pagination, aggregate SQL reports |
| Maintainability | Thin controllers, Action classes, Form Requests, Policies, typed React |
| Auditability | Immutable movement ledger; no destructive deletes of sold products or sales history |
| Accessibility | WCAG AA contrast, keyboard-operable POS |
| Browser support | Latest Chrome/Edge/Firefox/Safari; responsive from 320px |

---

## 16. Future Enhancements

1. **WiFi vendo operations (deferred)** — units, sites/locations, maintenance records, collections, IoT monitoring, technician scheduling, and subscriber billing. Start only after inventory + POS are complete and signed off.
2. **Serial & warranty tracking for store products** — `product_serials` for laptops/parts; warranty lookup.
3. **Customer records** — optional customers, sales history, store credit.
4. **Senior/PWD discounts** — discount types with statutory rules and receipt annotations.
5. **Multi-branch** — branches, per-branch stock, transfers.
6. **Barcode label printing** — generate/print product labels.
7. **Supplier payments & accounts payable**.
8. **Offline POS mode** with queued sync.
9. **E-receipts** via email/SMS and a public receipt verification page.
10. **Audit log table** for admin actions beyond stock/sales.
11. **Dashboard charts** (sales trends, top products) with date comparisons.
12. **Expiry/FEFO and serial tracking** — advanced lot features beyond FIFO cost layers (FIFO costing is implemented in v1).
13. **Versioned store settings** — `store_setting_versions` referenced by sales so reprints show the exact header/TIN/footer used at sale time (still normalized).

---

## 17. Assumptions & Decisions to Confirm

| # | Question | Default assumed in this spec |
|---|----------|------------------------------|
| 1 | VAT registered? | Yes — 12% VAT, prices tax-inclusive, configurable in settings |
| 2 | Senior/PWD discounts in v1? | No — future enhancement; manual order discount available |
| 3 | Serial numbers for store products? | No — future enhancement |
| 4 | Multiple branches? | No — single store |
| 5 | Customer accounts? | No — walk-in sales only |
| 6 | Credit/utang sales? | No — full payment at checkout |
| 7 | Barcode hardware? | USB keyboard-wedge scanner (works as text input) |
| 8 | Receipt printing? | Browser print to 80mm thermal / PDF |
| 9 | Product deletion? | Deactivate only (`is_active`) |
| 10 | Who can void sales? | Admin only |
| 11 | WiFi vendo operations? | Deferred — not in current scope; no vendo tables, routes, pages, or seeders until Phase 1 is complete |
| 12 | How are price changes handled when new stock costs more? | `selling_price` is manual and applies only to new receipts; each batch stores its own `unit_cost` and `unit_price`; old stock keeps its price; checkout charges FIFO price tiers |
| 13 | How long are sales and receipts retained? | Permanently — sales, payments, returns, and stock movements are never hard-deleted; voids and returns only add state/rows |

Any change to these decisions must be reflected in the schema and business rules above before implementation.

