# Audit: Revert Mermaid LR Layout and Add Native ERD Preview

**Date**: 2026-12-13 20:04:29
**Task**: Resolve the remaining crow's-foot confusion by reverting the Mermaid layout change and providing a rendered preview of the corrected native draw.io ERD.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos-erd.mmd` | Removed the explicit `direction LR` directive, returning Mermaid to its default top-to-bottom layout. Kept parent-before-child entity order and all 21 relationships. Added notes explaining fork orientation and directing draw.io users to the native file. |
| `vinzpos-erd.drawio` | Regenerated with the orthogonal connectors and explicit ports from the previous pass; content remains valid with 19 tables and 21 edges. |
| `vinzpos-erd.png` | New preview exported from the corrected native draw.io diagram via draw.io's export service. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

The previous pass changed the native draw.io connectors but did not visually change the Mermaid source, so viewing the Mermaid looked identical. This pass:

- Reverts Mermaid to its default top-to-bottom layout instead of forcing left-to-right.
- Keeps the parent-first declaration order and standard crow's-foot cardinality.
- Adds a PNG preview of the corrected native draw.io ERD so the actual alignment can be inspected directly.

The Mermaid fork orientation is standard: forks on horizontal connectors are vertical, and forks on vertical connectors are horizontal. Draw.io's Mermaid import can flatten or rotate those markers, so the native `.drawio` and `.png` are the reliable draw.io artifacts.

## Verification

- `vinzpos-erd.drawio` parses with **19 tables** and **21 edges**.
- Corrected draw.io export: **1863 x 1870 PNG**, 325,604 bytes.
- Zoomed endpoint checks confirm forks meet table edges squarely.
- Mermaid retains **21 relationships** and no explicit direction directive.
- No application code, database schema, or data changed.

## Notes

- Open `vinzpos-erd.png` to see the corrected ERD without importing anything.
- Open `vinzpos-erd.drawio` for editing in draw.io.
- Use `vinzpos-erd.mmd` only in Mermaid viewers/documentation.
- If an already-open draw.io tab still shows the old routing, close and reopen the file; draw.io does not reload changed files automatically.
