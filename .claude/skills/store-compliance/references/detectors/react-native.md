# React Native detector

Covers the JavaScript/TypeScript layer of any React Native app, Expo or bare. For native config, also load `native-ios.md` / `native-android.md` (bare) or `expo.md` (Expo).

## Resolve the effective config

- `react-native` version from `package.json`. Check its supported toolchain on the RN versions page.
- Bare projects: `npx react-native config` prints autolinked native modules.
- `pnpm ls --depth 0` / `npm ls --depth 0` / `yarn list --depth=0`: use the package manager the lockfile indicates.

## Where to look, by requirement area

| Area                        | Requirement IDs                            | Location / command                                                                                                                                             | Notes                                                               |
| --------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| SDK inventory               | XP-SDK-001, APL-PRIV-002/004, GPL-PRIV-001 | `package.json` dependencies, filtered for analytics, crash, ads, attribution, auth, payments, chat, maps, AI                                                   | Look up each one's native SDK version and privacy manifest support. |
| Account creation / deletion | APL-ACCT-001, GPL-ACCT-001, XP-ACCT-001    | `grep -rniE "sign.?up\|register\|create.?account\|delete.?account\|deleteUser\|destroy"` in `src/` (or `app/`)                                                 | Read the screens and API calls, not just the matches.               |
| Social login                | APL-ACCT-002                               | `@react-native-google-signin`, `react-native-fbsdk-next`, `expo-auth-session`, `@invertase/react-native-apple-authentication`, `expo-apple-authentication`     |                                                                     |
| Payments                    | APL-PAY-001/002, GPL-PAY-001/002           | `react-native-purchases`, `react-native-iap`, `expo-iap`, `@stripe/stripe-react-native`, `Linking.openURL` to checkout pages, paywall screens                  |                                                                     |
| Tracking                    | APL-PRIV-003, GPL-PERM-002                 | ad SDKs (`react-native-google-mobile-ads`), attribution (`react-native-appsflyer`, `react-native-adjust`, `react-native-branch`), `expo-tracking-transparency` |                                                                     |
| Third-party AI              | APL-PRIV-005                               | `fetch`/`axios` calls to AI provider domains, AI SDK packages                                                                                                  |                                                                     |
| UGC                         | APL-UGC-001, GPL-CONTENT-002               | post, comment, chat, upload features; report/block actions                                                                                                     |                                                                     |
| Privacy policy link         | XP-PRIV-001                                | settings and sign-up screens; env/constants for URLs                                                                                                           |                                                                     |
| Production gating           | XP-QUAL-001, APL-QUAL-001                  | `__DEV__` checks, env flags, debug screens, test routes, `console.log` of tokens                                                                               |                                                                     |
| Secrets                     | XP-SEC-001                                 | `.env*` in `git ls-files`, client-exposed env schema, hard-coded keys                                                                                          |                                                                     |
| Token storage               | XP-SEC-003                                 | storage used by the auth layer (`AsyncStorage`, `react-native-mmkv` with or without `encryptionKey`, `expo-secure-store`, `react-native-keychain`)             |                                                                     |
| Accessibility               | XP-A11Y-001                                | shared UI components first (Button, Input, Icon button): `accessibilityLabel`, `accessibilityRole`, `allowFontScaling`, `hitSlop`; then sample screens         | Fixing a shared component fixes every usage.                        |
| Edge-to-edge                | GPL-UX-001                                 | `react-native-safe-area-context` usage per screen; `react-native-edge-to-edge` / RN ≥ 0.79 edge-to-edge defaults                                               |                                                                     |
| Launch crashes              | XP-QUAL-002                                | root layout/provider initialization, env validation at startup, crash reporter setup (Sentry, Crashlytics, Bugsnag)                                            |                                                                     |

## Stack-specific pitfalls

- Libraries add native permissions and required-reason API usage that the JS code never mentions. Always confirm on the resolved native output.
- `react-native-mmkv` without an `encryptionKey` stores data in plain files. That's fine for preferences, but it's a finding (XP-SEC-003) when it holds tokens. Respect the project's documented storage design and raise it as a recommendation, not a blocker.
- Dead OTA or CodePush setups: Microsoft App Center CodePush was retired in 2025. A project still depending on it ships a broken update path.
- Old `react-native` versions can't build with the Xcode or `targetSdk` the stores now require. The toolchain requirement turns into a framework upgrade.

## Fix conventions

- Use the package manager from the lockfile and any project rule (for example "pnpm only").
- User-facing strings added by a fix (deletion confirmation, disclosure screens) go through the project's i18n system.
- Add tests for new behavior following the project's testing rules.
