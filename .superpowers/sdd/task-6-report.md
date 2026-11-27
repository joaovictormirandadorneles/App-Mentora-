# Task 6 Report: Map disciplina.js

- Resolves the active discipline from `id_disciplina` or the legacy `id` URL parameter and loads its name from `/disciplinas/{id}`.
- Filters the event feed to global events and events linked to the active discipline.
- Creates events with the logged-in user ID, active discipline ID, and the valid default tag `comunicado`; edits preserve existing author, discipline, and tag values.
- Renders event content using `textContent` and DOM nodes rather than inserting API-provided text as HTML.
- Updated `agendamentos.js` to accept the legacy `id` parameter so monitor listings remain scoped for existing discipline links.

Validation:
- `node --check` and `git diff --check` passed for both changed scripts.
- Exercised discipline lookup, global/discipline event filtering, safe event rendering, and event creation with mocked API responses.

Status: DONE
