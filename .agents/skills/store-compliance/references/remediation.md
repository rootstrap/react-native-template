# Remediation guide

How to implement approved findings (Phase 5) so the fix is correct, minimal, and consistent with the project.

## Before editing

1. Re-read the project's rules (`AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `agent_docs/*`). Note the constraints that apply to the change: package manager, how env values are read, i18n, storage helpers, API hook patterns, testing rules, layer boundaries.
2. Check the working tree (`git status`). If it has unrelated uncommitted changes, tell the user and ask whether to continue, so the fix doesn't get mixed with their work.
3. Group findings fixed by the same change (for example, one `expo-build-properties` edit fixing APL-BUILD-003 and GPL-SDK-001), and order the work: config → dependencies → native → app code → tests.

## While editing

- **Smallest change that satisfies the requirement.** No refactors, renames, or style changes along the way.
- **Use the stack's fix conventions** from the detector file (config plugins in Expo CNG, `tools:node="remove"` in Android manifests, etc.).
- **Dependencies:** install with the project's package manager and the stack-aware command (`npx expo install`, `flutter pub add`). Check compatibility with the current framework version first. A major framework upgrade is never done as a side effect; it needs its own explicit approval and usually its own branch.
- **User-facing behavior** (deletion flow, disclosure screens, paywall text): follow the project's UI components, navigation, i18n, forms, and API patterns. Add or update tests the way the project requires.
- **Secrets and signing:** never create, rotate, print, or commit keys, keystores, or credentials. Point to where they should live and stop.
- **Console and legal items:** don't simulate them in code. Add them to the Manual Verification checklist with exact steps.
- **Don't commit or push** unless the user asks. If they do, follow the repo's commit conventions.

## After editing

Go to Phase 6 in `SKILL.md`: run the quality gates, re-audit the affected requirements, and produce the Release Readiness Delta. If a gate fails because of the change, fix it or revert that change and report it. Never leave the project in a failing state without saying so.
