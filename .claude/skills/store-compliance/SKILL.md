---
name: store-compliance
description: Audits a mobile app for Apple App Store and Google Play release readiness (technical, functional, privacy and policy requirements), reports blockers and rejection risks with evidence, and fixes approved findings. Use when the user asks to "check store compliance", "is the app ready for the App Store / Play Store", "prepare a release", "prepare a store submission", "why could Apple/Google reject this", "audit before release", "check target SDK / Xcode / privacy manifest requirements", or "what do the new Apple/Google policies mean for this app". Works for Expo, React Native, Flutter, and native iOS/Android projects.
---

# Store Compliance & Release Readiness

## Purpose

Decide, with evidence, whether this project can ship to the Apple App Store and Google Play, and what stands in the way. Then, only with the user's approval, fix what can be fixed and prove the fix with a re-audit.

The skill is framework-agnostic. Platform rules live in `references/requirements/`, framework-specific inspection lives in `references/detectors/`, and both are data files that can be extended without touching this workflow.

## Ground rules

- **Never modify the project before the user approves specific findings** (Phase 5). Phases 1–4 are read-only. Running read-only commands (`git`, `cat`, `grep`, `npx expo config`, `pnpm ls`, `./gradlew :app:dependencies`) is fine.
- **The local catalog is a starting point, not the truth.** Each requirement has a `Last verified` date. Re-check against the official source (`references/sources.md`) for every requirement that has a deadline, an "upcoming" status, or a `Last verified` date older than 90 days. If you can't reach the web, say so in the report and mark those requirements `Unverified against live source`.
- **Separate what you know from what you suspect.** Every finding has exactly one status:
  - `Confirmed`: the evidence in the project shows the requirement is not met.
  - `Risk`: the evidence suggests a likely rejection, but it depends on runtime behavior, reviewer judgment, or console state.
  - `Unverified`: the requirement applies, but it can't be checked from the source (console settings, metadata, legal pages, signing on CI).
  - `Not applicable`: the requirement doesn't apply to this app. Say why in one line (for example "no in-app purchases found").
- **Evidence or it didn't happen.** A `Confirmed` or `Risk` finding cites `path:line` or the exact command output. Don't infer from file names alone.
- **Follow the project's own rules.** Read `AGENTS.md` / `CLAUDE.md`, `REVIEW.md`, and `agent_docs/` (or the project's equivalents) before proposing fixes. A fix that breaks a project convention is not a fix.

## Workflow

### Phase 1 — Load context

1. Read the project instructions (`AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `agent_docs/*`, `README*`) when present.
2. Read `references/report-format.md`: it defines the finding schema, severity scale, and report layout used in every later phase.
3. Read `references/sources.md` and refresh volatile requirements (see Ground rules). Prefer, in this order: the official requirement page, the official news/announcement page, then the console help page. When two official sources disagree, use the most recent one and note the discrepancy in the finding.

### Phase 2 — Fingerprint the project

Identify, with evidence:

- **Stack:** Expo managed / Expo with prebuild (CNG) / bare React Native / Flutter / native iOS / native Android / other. Use the detection table in `references/detectors/README.md`, then load the matching detector file(s). Several can apply (for example, Expo also loads `react-native.md`; a project with committed `ios/` also loads `native-ios.md`).
- **Targets:** iOS, iPadOS, Android phone, plus any of tvOS, watchOS, visionOS, Wear OS, Android TV, Automotive, Web. Only audit the store targets the project actually ships.
- **Build and release path:** EAS, Fastlane, Xcode Cloud, Gradle/CI, Codemagic, etc. Note the build profiles and which one produces the store binary.
- **App profile:** the feature flags that make conditional policies apply. Answer each one with evidence:
  `accounts/login` · `third-party/social login` · `in-app purchases or subscriptions` · `physical goods or external payments` · `ads / ad SDKs` · `analytics / tracking` · `user-generated content` · `location` · `camera / microphone / photos` · `contacts / calendar` · `health / fitness` · `background modes` · `push notifications` · `children audience` · `crypto / finance / gambling` · `VPN / device admin` · `web views loading remote content` · `AI-generated content`.

Write the fingerprint down. It is the "applicability" input for Phase 3.

### Phase 3 — Audit

For each platform in scope, walk the catalog in this order:

1. `references/requirements/apple.md` (when iOS-family targets are in scope)
2. `references/requirements/google.md` (when Android-family targets are in scope)
3. `references/requirements/cross-platform.md` (always)

For each requirement:

1. Decide applicability from the fingerprint. Skip with `Not applicable` plus a one-line reason when it doesn't apply.
2. Run the checks described in the requirement, using the detector file for _where_ to look in this stack.
3. Go beyond config when the requirement is behavioral: read the code paths that implement the feature (for example, find the account deletion flow, the paywall, the permission prompts and the copy shown before them, the login screen's social options).
4. Record a finding using the schema in `references/report-format.md`.

Also look for issues the catalog doesn't list but the App Review Guidelines or the Developer Program Policies clearly cover (placeholder content, test/debug screens reachable in production builds, hard-coded staging URLs, broken links, crashes on launch paths). Record those with requirement ID `ADHOC-n` and a citation to the guideline section.

For large projects, it's fine to delegate independent audit areas (for example "permissions and privacy", "payments", "build toolchain") to subagents in parallel. Give each one the fingerprint, the relevant catalog section and the detector file, and require the same finding schema back.

### Phase 4 — Report

Produce the report exactly as laid out in `references/report-format.md`:

Executive Summary → Critical Blockers → Potential Rejection Risks → Upcoming Requirements → Recommendations → Manual Verification Required → Action Plan → Not Applicable (collapsed list).

Present it in chat. If it is long, show the Executive Summary, Critical Blockers and the Action Plan in chat, and offer to export the full report (option 5 in Phase 5). Don't write the export file during Phase 4: like everything before Phase 5, this phase is read-only.

### Phase 5 — Interactive resolution

After the report, ask the user how to proceed. Use a structured question tool if one is available, otherwise a numbered list:

1. **Fix all Critical Blockers.**
2. **Fix all findings marked auto-fixable.**
3. **Pick findings one by one.** List the finding IDs with a one-line summary and let the user select several.
4. **Implementation plan only.** Write a step-by-step plan per finding (files, changes, commands, risks) without touching code.
5. **Export the report.** Write it to a file for later review.

Rules for this phase:

- Treat the user's selection as approval for exactly those findings. Anything else needs a new approval.
- Before editing, show the concrete change list (files and what changes in each) for the selected findings when it touches more than a handful of files, adds or upgrades a dependency, changes signing/entitlements/bundle IDs, or changes user-visible behavior. Ask again if the plan reveals a bigger change than the finding suggested.
- Never do these without a separate, explicit confirmation: bump a major framework version (Expo SDK, React Native, Flutter, AGP, Kotlin, Xcode project format), change bundle ID / application ID / signing identities, delete user data paths, or touch anything in the store consoles.
- Findings that need console or legal work (privacy policy URL, age rating questionnaire, Data safety form) can't be "fixed" in code. Turn them into a precise checklist for the user instead.

Implement using `references/remediation.md`.

### Phase 6 — Validate and re-audit

1. Run the project's quality gates (lint, type-check, tests). Find them in `agent_docs/commands.md`, `package.json` scripts, `Makefile`, `melos.yaml`, Gradle tasks, or Xcode schemes. Run config-resolution checks that need no device, such as `npx expo config --type public`, `npx expo-doctor`, `npx expo prebuild --no-install --clean` in a scratch copy, `flutter analyze`, or `./gradlew :app:lint`.
2. Only run a full native or cloud build (`eas build`, `xcodebuild archive`, `./gradlew bundleRelease`) if the user agrees, because it costs time and possibly money.
3. Re-run Phase 3 for every requirement touched by a change, plus anything the changes could affect (for example, a dependency upgrade re-triggers SDK, privacy-manifest and 16 KB checks).
4. Produce the **Release Readiness Delta**, described in `references/report-format.md`: before/after status per finding, new findings introduced, still-open items, and the commands run with their results. Report failures with the actual output. Don't call something fixed unless the re-check passed.

## Export

Only when the user explicitly asks to export (option 5, or in their own words). A long report is not a reason to export without asking.

- Write the report to `STORE_COMPLIANCE_REPORT.md` at the repo root. If the file already exists, ask before overwriting it.
- Make sure it is ignored by git. If it is missing from `.gitignore`, tell the user and append the entry below (it's part of the approved export):

```gitignore
# Store compliance report scratchpad (agents)
STORE_COMPLIANCE_REPORT.md
```

- Report back with the relative path.

## Extending the skill

- **New or changed requirement:** add or edit an entry in the right file under `references/requirements/` using the entry template at the top of that file. Keep IDs stable, never reuse a retired ID, and update `Last verified`.
- **New platform or store** (for example, Huawei AppGallery, Amazon Appstore, Microsoft Store): add `references/requirements/<store>.md` following the same entry template, add its sources to `references/sources.md`, and list it in Phase 3.
- **New framework:** add `references/detectors/<framework>.md` following the template in `references/detectors/README.md`, and add a detection row to that README.
