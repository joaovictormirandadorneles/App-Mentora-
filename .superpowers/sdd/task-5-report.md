# Task 5 Report: Fix login.js

- New accounts now use `cursos` and `id_disciplinas` arrays; monitor days and workload are no longer written to `/usuarios`.
- Monitor registration creates a `/monitores` relation after the user is created, with `dias_semana`, `carga_horaria`, and an empty `monitorias.dias` array.
- `mudarCargo()` creates a monitor relation on promotion and removes linked relations on demotion.
- Failed cross-collection operations trigger compensating requests; failed compensation is logged and shown to the user.
- New monitor relations start with `id_disciplina: null` because the registration form does not select a discipline.

Validation:
- `node --check` passed for all five migrated scripts.
- `git diff --check` passed.
- Exercised monitor registration, promotion/demotion, and rollback paths with mocked JSON Server responses.
- Confirmed no calls to the removed `/monitorias`, `/agendamentos`, `/disponibilidades`, or `/tag` endpoints remain in the five migrated scripts.

Status: DONE
