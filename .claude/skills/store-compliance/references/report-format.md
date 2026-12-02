# Report format

Every audit and every re-audit uses this format, so reports can be compared across runs.

## Finding schema

Each finding is one block:

```markdown
#### <FINDING-ID> · <short title>

| Field        | Value                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------- |
| Status       | Confirmed · Risk · Unverified · Not applicable                                                 |
| Platform     | iOS · Android · Both (+ form factor if relevant)                                               |
| Severity     | Blocker · High · Medium · Low · Info                                                           |
| Requirement  | <catalog ID, e.g. APL-BUILD-001> (<type: Mandatory · Upcoming · Conditional · Recommendation>) |
| Deadline     | <YYYY-MM-DD, or "In force", or "—">                                                            |
| Source       | <official URL> (checked <YYYY-MM-DD> · or "catalog only, not re-verified")                     |
| Evidence     | `path/to/file:line`: <what it shows> · or `<command>` → <relevant output>                      |
| Fix          | <concrete change: what, where>                                                                 |
| Effort       | S (< 1h) · M (< 1 day) · L (> 1 day)                                                           |
| Impact       | <what the fix touches and the regression risk>                                                 |
| Auto-fixable | Yes · Partial (<what's left to do by hand>) · No (<why: console, legal, design decision…>)     |
```

`FINDING-ID` is `<platform prefix>-<n>` in report order: `IOS-1`, `AND-1`, `BOTH-1`. The catalog ID stays in the Requirement row, so findings can be traced back to the catalog.

## Severity scale

| Severity    | Meaning                                                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Blocker** | The upload is rejected automatically, or the submission can't be sent (wrong SDK, missing required declaration, console gate). Also any guideline breach that will certainly get the app rejected in review. |
| **High**    | A likely rejection in human review, or removal or loss of visibility after a published deadline.                                                                                                             |
| **Medium**  | A plausible rejection depending on the reviewer, or a requirement whose deadline is within 90 days.                                                                                                          |
| **Low**     | A best practice, or a requirement whose deadline is more than 90 days away.                                                                                                                                  |
| **Info**    | Context the team should know about. No action needed now.                                                                                                                                                    |

Severity reflects the date of the audit. A Low upcoming requirement becomes a Blocker on its deadline, so always show the deadline.

## Report layout

```markdown
# Release Readiness Report: <app name> (<version/build if known>)

Audited <YYYY-MM-DD> · Commit `<short sha>` · Stack: <fingerprint one-liner>
Sources re-verified online: <yes / partially (list) / no: reason>

## Executive Summary

| Store       | Status                               | Blockers | High | Medium | Unverified |
| ----------- | ------------------------------------ | -------- | ---- | ------ | ---------- |
| App Store   | Ready · Ready with risks · Not ready | n        | n    | n      | n          |
| Google Play | …                                    |          |      |        |            |

<2–4 sentences: the verdict and the single most important thing to do.>

App profile: <the fingerprint flags that turned on conditional policies>

## Critical Blockers

<Status Confirmed + Severity Blocker. Full finding blocks.>

## Potential Rejection Risks

<Status Risk, any severity, plus Confirmed High/Medium that aren't blockers.>

## Upcoming Requirements

<Requirements with a future deadline, sorted by date. Full finding blocks, or a table when the project already complies:>
| Deadline | Platform | Requirement | Project status |

## Recommendations

<Low/Info findings and best practices. Compact table is fine.>

## Manual Verification Required

<Status Unverified. One checklist line each: what to check, where (console path, URL), and what "pass" looks like.>

- [ ] …

## Action Plan

<Ordered list: blockers first, then by deadline, then by effort. Group findings that are fixed by the same change.>
| # | Findings | Change | Effort | Auto-fixable | Owner hint (dev / PM / legal) |

## Not Applicable

<details><summary>n requirements not applicable</summary>
- <catalog ID>: <reason>
</details>
```

Status rules for the summary:

- **Not ready**: at least one Confirmed Blocker.
- **Ready with risks**: no Confirmed Blocker, but any Confirmed or Risk finding of Medium severity or higher, or any Unverified that could be a Blocker.
- **Ready**: neither of the above.

## Release Readiness Delta (after fixes)

```markdown
# Release Readiness Delta: <app name>

Before: <date, commit> · After: <date, working tree or commit>

| Store | Before | After |
| ----- | ------ | ----- |

## Resolved

| Finding | Change made | Re-check |

## Still open

| Finding | Why (not selected / needs console / failed fix) |

## New findings introduced

<Full finding blocks, or "None found".>

## Validation run

| Command | Result |
<Paste the failing output for anything that didn't pass.>
```
