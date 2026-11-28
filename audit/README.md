# Audit Log (newest first)

| # | Audit File | Date | Task |
|---|-----------|------|------|
| 1 | 20261125-103848-atomic-columns-in-original-migrations.md | 2026-11-25 10:38:48 | Remove extra migration and apply atomic name/address columns directly in original migrations |
| 2 | 20261125-103456-atomic-name-address-columns.md | 2026-11-25 10:34:56 | Split person names and postal addresses into atomic columns for 1NF |
| 3 | 20261125-102757-inventory-pos-migrations-3nf.md | 2026-11-25 10:27:57 | Create and run inventory + POS migrations only, normalized to 1NF/2NF/3NF |
| 4 | 20261125-102105-remove-vendo-inventory-pos-only.md | 2026-11-25 10:21:05 | Remove vendo from `SYSTEM.md` so the current scope is strictly inventory + POS |
| 5 | 20261125-101029-sales-receipt-retention-3nf.md | 2026-11-25 10:10:29 | Keep permanent sales/receipt history for reporting while maintaining 3NF; remove redundant return refund column; add reporting/receipt retention rules |
| 6 | 20261125-100027-stock-in-pricing-policy.md | 2026-11-25 10:00:27 | Clarify stock-in pricing: selling price stays manual, per-receipt costs are preserved, valuation is estimated |
| 7 | 20261125-095008-focus-inventory-pos-first.md | 2026-11-25 09:50:08 | Update `SYSTEM.md` to focus on inventory + POS first, with vendo and dashboard/user management as later phases |
| 8 | 20261124-210119-simplify-system-spec.md | 2026-11-24 21:01:19 | Simplify `SYSTEM.md` to a simple POS + product inventory + vendo inventory spec |
| 9 | 20261124-205148-add-vendo-module.md | 2026-11-24 20:51:48 | Add WiFi vendo module, technician role, and vendo inventory/collections to `SYSTEM.md` |
| 10 | 20261124-204150-complete-system-spec.md | 2026-11-24 20:41:50 | Complete `SYSTEM.md` into a full Vinz POS system specification |
