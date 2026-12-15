# Audit: Correct Mermaid ERD Crow's Foot Layout

**Date**: 2026-12-13 19:30:40
**Task**: Make sure the Mermaid ERD crow's foot cardinality renders with the many side on the child entity.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos-erd.mmd` | Reordered entity declarations parent-before-child, added `direction LR`, and documented the cardinality convention. All 21 relationships remain unchanged in meaning. |
| `vinzpos-erd.drawio` | Regenerated alongside the Mermaid source. Content is unchanged and still validates with 19 tables and 21 relationships. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

The previous Mermaid source used correct crow's-foot tokens, but entities were declared in domain order rather than parent-to-child order, and no layout direction was specified. That could place parents and children in an order that made the many side look like it was on the wrong entity.

The Mermaid source now:

- Declares entities in dependency order: roles/users, categories/brands/products/batches, customers/sales/items/payments/returns, suppliers/purchase orders/items, then stock movements.
- Uses `direction LR` so parents flow left and children flow right.
- Keeps the parent side as `||` or `|o` and the child side as `o{`.
- Documents the convention in the file header.

## Verification

- Mermaid rendered successfully through Kroki with no syntax or parse errors.
- Render output contains **21 relationship paths** and **21 crow's-foot end markers** (`er-zeroOrMoreEnd`).
- Optional parent markers are present on the four nullable relationships: brands to products, customers to sales, sale items to stock movements, and users to stock movements.
- Final relationship list is unchanged:
  - Roles -> users
  - Users -> passkeys, sales, returns, purchase orders, stock movements
  - Categories/brands -> products
  - Products -> stock batches, sale items, purchase order items
  - Customers -> sales
  - Sales -> sale items, payments, returns
  - Returns -> return items
  - Sale items -> return items, stock movements
  - Suppliers -> purchase orders
  - Purchase orders -> purchase order items
  - Stock batches -> stock movements
- `vinzpos-erd.drawio` still parses as XML with 19 tables and 21 edges.
- No application code or database schema changed.

## Notes

- The logical `roles -> users` relationship remains drawn as an identifying-style line in Mermaid because Mermaid does not provide the red dashed styling used in draw.io. Its label still says `role_id (logical)`.
- The draw.io file was not visually re-laid out; its existing table positions and crow's-foot arrows already pointed to the child side.
