# Audit: Install UI UX Pro Max skill globally

**Date**: 2026-12-01 10:21:18
**Task**: Install the ui-ux-pro-max skill globally from https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

## Files Changed
| File | Changes |
|------|---------|
| (none in project) | Global tooling install only; no project files were modified |

## Summary
Installed the UI UX Pro Max skill globally via `npx ui-ux-pro-max-cli init --ai opencode --global`. The CLI placed seven skills under `~/.opencode/skills` (`ui-ux-pro-max`, `ui-styling`, `design-system`, `design`, `brand`, `banner-design`, `slides`). They were also copied to OpenCode's documented global discovery path `~/.config/opencode/skills`. OpenCode now advertises all seven skills.

## Notes
- On Windows, `python3` is not available, but Python 3.10 and 3.12 are installed as `python`/`py`. The bundled `search.py` script works when invoked with `python`; `python3` commands in the skill docs need that substitution.
- No project source files were changed by this task.
