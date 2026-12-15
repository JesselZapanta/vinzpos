# Audit: Align ER Crow's Feet with Orthogonal Connectors

**Date**: 2026-12-13 20:00:40
**Task**: Fix the crow's-foot symbols so they align with the relationship lines and meet the tables squarely.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos-erd.drawio` | Replaced diagonal `entityRelationEdgeStyle` connectors with `orthogonalEdgeStyle` and explicit side/top ports. Increased ER marker sizes from 10 to 12. |
| `vinzpos-erd.mmd` | Kept the standard Mermaid cardinality markers and added a note directing draw.io users to the native ERD instead of the Mermaid import. |
| `audit/README.md` | Added this audit as the newest entry. |

## Root Cause

The Mermaid cardinality syntax was correct, but the draw.io artifact used `entityRelationEdgeStyle` with no explicit ports. Draw.io routed many connectors diagonally and attached the ER markers based on the table side, not the line angle. The result was forks that looked vertical, horizontal, or detached from diagonal lines.

## Fix

All 21 draw.io connectors now use `edgeStyle=orthogonalEdgeStyle` with explicit ports:

- Different columns: parent exits its right/left side, child enters its left/right side.
- Adjacent tables in the same column: parent exits bottom/top, child enters top/bottom.
- Non-adjacent tables in the same column: connector routes around the right side of the column.
- ER marker size increased to 12 for visibility.
- Cascades and nullable parent markers remain unchanged.

## Verification

- Draw.io XML parses successfully with **19 tables** and **21 edges**.
- Rendered the native `.drawio` through draw.io's own export service to a PNG.
- Zoomed endpoint checks confirm:
  - Horizontal connectors have horizontal forks meeting the table edge.
  - Vertical connectors have vertical forks meeting the table edge.
  - No fork is detached or rotated against its final line segment.
- Mermaid source still contains 21 relationships with correct parent/child cardinality.
- No application code, database schema, or data changed.

## Notes

- Vertical and horizontal forks are both correct: the orientation follows the final segment of the connector. A fork entering a table from the top/bottom is vertical; one entering from the left/right is horizontal.
- For draw.io editing, open `vinzpos-erd.drawio`. Draw.io's Mermaid importer can flatten or rotate ER markers, so the Mermaid file is kept for Mermaid viewers and documentation.
