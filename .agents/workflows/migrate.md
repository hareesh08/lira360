# Workflow: Migration

## When to use

A framework, module-layout, toolchain, or data-schema migration. First use: the React Native migration in [ADR-001](../../docs/architecture/decisions/ADR-001.md).

## Steps

1. Create a baseline. The repository is not a git repository yet, so initialize git and commit or tag the current tree before any destructive change. No migration without a rollback point.
2. Write a scoped task in `.agents/tasks/` with the before and after tree, acceptance criteria, and verification commands.
3. Move or rename files in one commit. Update Gradle settings, module paths, and imports. Preserve the application identity and user data.
4. Apply the target structure from [rules section 3](../rules/rules.md): `src/{app,features,shared,specs}` and `android/{app,core,modules}`.
5. Update documentation paths in the same commit: architecture index, module pages, ADR implementation status, the edit tree in [the rules](../rules/rules.md), and `docs/schema.sql` if the schema changes.
6. Verify the build, tests, and the affected runtime path. Document any exact failure instead of guessing.
7. Record a new ADR if the migration changes an architectural decision.

For database migrations: number them, make them forward-only, back up data before applying, test the upgrade from the previous schema, and update `docs/schema.sql` in the same commit.

## Docs to consult and update

- [Architecture index](../../docs/architecture/index.md)
- [Architecture overview](../../docs/architecture/overview.md)
- [Build tooling](../../docs/architecture/modules/build-tooling.md)
- [ADR-001](../../docs/architecture/decisions/ADR-001.md), [ADR-004](../../docs/architecture/decisions/ADR-004.md)
- [Rules](../rules/rules.md)

## Verification

Use the commands on the owning module page. For the React Native migration, the Android build and the JavaScript bundle and typecheck must both pass. `TODO(verify): final React Native commands.` File size limits apply from the first migrated commit.

## Rollback

Revert the migration commits to the baseline tag and restore data from the pre-migration backup. A migration without a tested rollback path is not done.
