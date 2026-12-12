# Documentation Map

One topic per file. Parents link to children; they do not retell them. The code is the source of truth; stale docs are bugs.

| Audience | Start here |
| --- | --- |
| AI coding agent | [AGENT.md](AGENT.md) |
| New contributor | [architecture/overview.md](architecture/overview.md) |
| Architecture / module lookup | [architecture/index.md](architecture/index.md) |
| Coding conventions | [code-style.md](code-style.md) |
| Database schema snapshot | [schema.sql](schema.sql) |
| Known issues and resolutions | [issues-tracker.md](issues-tracker.md) |
| Future feature plans | [plan/](plan/) |
| Commit and changelog rules | [commit-style.md](commit-style.md) |
| Task workflow | [../.agents/workflows/](../.agents/workflows/) |
| Scoped tasks | [../.agents/tasks/](../.agents/tasks/) |
| Agent contract | [../.agents/rules/rules.md](../.agents/rules/rules.md) |

## Stub table

Parents that only forward:

| Stub | Canonical destination |
| --- | --- |
| [`AGENTS.md`](../AGENTS.md) (repo root) | [AGENT.md](AGENT.md) |
| `docs/README.md` (this page) | map only; no architecture content |
| [architecture/index.md](architecture/index.md) | module, integration, and ADR pages |
| [AGENT.md](AGENT.md) | overview, index, rules, workflows |
