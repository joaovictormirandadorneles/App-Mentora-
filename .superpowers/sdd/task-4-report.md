# Task 4 Report: Fix perfil.js

- Updated profile course resolution to map `usuarios.cursos` IDs through `/cursos`, retaining support for the legacy `curso` field.
- Updated discipline resolution to map `id_disciplinas` through `/disciplinas`, and monitor relations through `/monitores?id_monitor=...`.
- Normalized abbreviated cargo values (`alu`, `mon`, `prof`, `adm`) for correct profile labels and discipline grouping.
- Added optional profile loading from the `id_usuario` URL parameter.
- Kept API failures visible through the existing profile error state instead of silently displaying unresolved values.

Validation:
- `node --check codigo/public/assets/js/perfil.js`
- `git diff --check`
- Verified course, discipline, and monitor relations against `codigo/db/db.json`.

Status: DONE
