---
name: feedback-no-new-dependencies
description: Never install a new npm package to satisfy a task; verify an already-installed package can do it, else stop and report
metadata:
  type: feedback
---

Do not add dependencies to `frontend/package.json` to satisfy a feature task. First check whether a
package already installed exposes what is needed (including subpath entry points), by inspecting
`frontend/node_modules/<pkg>/package.json` `exports` and the physical files. If nothing installed can
do it, **stop and report** rather than installing.

**Why:** On US-6.1 (locale persistence) the obvious choices were
`@react-native-async-storage/async-storage` or `expo-secure-store`, but `expo-sqlite ~15.1.4` — already
a dependency — ships `expo-sqlite/kv-store`, an AsyncStorage-compatible key-value store. The user
explicitly scoped the task to "verify it resolves; if and only if it does not, stop and report instead
of installing something". `.claude/rules/security.md` also gates new packages behind a maintenance/
download check plus `pnpm audit`, so an unreviewed install is a rule violation, not just extra weight.

**How to apply:** Whenever a task needs a capability the codebase does not have yet (storage, crypto,
date handling, charts…), search the installed dependency tree before reaching for a new package.
Prove resolution with real evidence — `node -e` on the package's `exports` map, plus
`npx expo export` and a `strings` grep on the emitted `.hbc` to confirm the module actually reaches
the bundle, not merely that `tsc` accepted the import.
