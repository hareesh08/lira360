# Commit Style

Current state: no git repository or CI; both build types are signed with the debug keystore, so there is no production signing. Rules apply after `git init`.

## Titles

Conventional Commits: `type(scope): imperative summary`.

- Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.
- Scopes: `app`, `ui`, `build`, `native`, `deps`, `release`, `docs`.
- At most 72 characters; lowercase after the colon; no period.

## Bodies

- Explain why, not what; wrap at 72.
- Reference the task and ADR.
- Use `BREAKING CHANGE:` for breaks.
- One logical change per commit; docs and `docs/schema.sql` ship with the code.

## Changelog

- Keep a Changelog sections: Added, Changed, Deprecated, Removed, Fixed, Security.
- Create `CHANGELOG.md` at the first release with an `Unreleased` section.
- Include user-visible changes only.

## Versioning

- `versionCode = 1`, `versionName = "1.0"` in `android/app/build.gradle`.
- SemVer for `versionName`; increasing integer for `versionCode`.
- Never keep two version sources.
- No production signing config exists; store signing remains blocked until [the foundation task](../.agents/tasks/foundation-tooling.md) adds it. Local release builds sign with the debug keystore.

## Branches and PRs

Short-lived branches, no direct `main` pushes, PRs under 400 lines with one approval. CI gates are in [rules section 11](../.agents/rules/rules.md) and are not configured yet.

## Related

- [Release workflow](../.agents/workflows/release.md)
- [Agent rules](../.agents/rules/rules.md)
- [Architecture index](architecture/index.md)
