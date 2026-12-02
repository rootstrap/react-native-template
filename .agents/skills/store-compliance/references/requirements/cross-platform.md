# Cross-platform requirements catalog

Requirements that both stores enforce in a similar way, or that affect review on both. IDs use the prefix `XP-<AREA>-<nnn>`. Findings from this file get the platform `Both` unless the evidence is platform-specific. Each entry links to the store-specific IDs it covers, so a single finding can satisfy both.

---

### XP-PRIV-001 · Privacy policy is linked in the app and in both consoles

- Type: Mandatory
- Applies to: all apps (both stores require a privacy policy URL)
- Check: a privacy policy link reachable from inside the app (settings, sign-up, about), its URL in config (`Env`, constants), and whether it is a placeholder (`example.com`, `TODO`, empty). The URLs entered in the consoles can't be checked from code.
- Pass: a real URL, reachable in the app, consistent with the data the app collects.
- Fix: add a link in settings and on sign-up. The policy content itself belongs to legal.
- Auto-fixable: Partial
- Covers: Apple 5.1.1(i), Google User Data policy
- Source: https://developer.apple.com/app-store/review/guidelines/#5.1.1 · https://support.google.com/googleplay/android-developer/answer/10144311
- Last verified: 2026-12-02

### XP-ACCT-001 · Account deletion flow (shared implementation)

- Type: Conditional
- Applies to: apps with account creation
- Check: see APL-ACCT-001 and GPL-ACCT-001. One in-app flow usually satisfies both stores; Google also needs the web URL.
- Pass: both store entries pass.
- Fix: one shared flow: settings entry → confirmation (explains what's deleted and the timing) → API call → clear local tokens and storage → sign-out navigation.
- Auto-fixable: Partial
- Covers: APL-ACCT-001, GPL-ACCT-001
- Last verified: 2026-12-02

### XP-SEC-001 · No secrets in the app binary or repo

- Type: Mandatory (security), Recommendation (review)
- Applies to: all apps
- Check: committed `.env*` files with real values, private API keys or service-account JSON in source or in client-exposed env (anything a JS/Dart bundle or `Info.plist`/`strings.xml` contains is public), keystores and `.p8`/`.p12` in git, and hard-coded tokens.
- Pass: only public keys designed for clients (for example, Firebase API keys or Sentry DSNs) are shipped. Real secrets live on the server or in CI.
- Fix: move to server or CI secrets and rotate any secret that was exposed (rotation is the user's job; flag it).
- Auto-fixable: Partial
- Source: https://developer.apple.com/app-store/review/guidelines/#5.1.1 · https://support.google.com/googleplay/android-developer/answer/10144311
- Last verified: 2026-12-02

### XP-SEC-002 · Network security: HTTPS only

- Type: Mandatory (Apple, unless an exception is justified) · Recommendation (Google)
- Applies to: all apps
- Check: iOS `NSAppTransportSecurity` → `NSAllowsArbitraryLoads` or per-domain exceptions. Android `usesCleartextTraffic="true"` or a `network_security_config` that allows cleartext in release. `http://` URLs in production config.
- Pass: no global exceptions in release. Any per-domain exception has a reason.
- Fix: remove exceptions; use HTTPS endpoints. Keep debug-only exceptions inside debug build types.
- Auto-fixable: Yes (when the endpoints already support HTTPS)
- Source: https://developer.apple.com/documentation/security/preventing-insecure-network-connections · https://developer.android.com/privacy-and-security/security-config
- Last verified: 2026-12-02

### XP-SEC-003 · Sensitive data at rest

- Type: Recommendation
- Applies to: apps that store tokens, credentials, or personal data on the device
- Check: where auth tokens and personal data are stored (Keychain/Keystore via `expo-secure-store`, `react-native-keychain`, `flutter_secure_storage`, EncryptedSharedPreferences; versus plain `AsyncStorage`, unencrypted MMKV, `SharedPreferences`, `UserDefaults`). Check whether logs print tokens or personal data in release.
- Pass: secrets in Keychain/Keystore, or in storage encrypted with a key held there. No sensitive data in release logs.
- Fix: migrate the storage of secrets. Respect the project's storage helpers and conventions; a storage migration touches auth, so confirm the design with the user first.
- Auto-fixable: Partial
- Source: https://mas.owasp.org/MASVS/
- Last verified: 2026-12-02

### XP-A11Y-001 · Accessibility basics

- Type: Recommendation (Apple Accessibility Nutrition Labels and Play's quality guidance build on it)
- Applies to: all apps
- Check (sample the main flows: onboarding, auth, primary feature, purchase):
  - Interactive elements have accessible labels and roles (`accessibilityLabel`/`accessibilityRole`, Flutter `Semantics`, `contentDescription`). Icon-only buttons are the usual gap.
  - Text scales with system font size (no `allowFontScaling={false}` on body text; no fixed-height text containers that clip).
  - Touch targets are at least 44×44 pt (iOS) / 48×48 dp (Android).
  - Color contrast meets WCAG AA for text; information isn't conveyed by color only.
  - Animations respect reduced motion.
- Pass: no systematic gaps in the sampled flows.
- Fix: add labels and roles, fix target sizes, respect font scaling. Follow the project's component library.
- Auto-fixable: Partial (labels and roles; contrast needs design)
- Source: https://developer.apple.com/design/human-interface-guidelines/accessibility · https://developer.android.com/guide/topics/ui/accessibility
- Last verified: 2026-12-02

### XP-QUAL-001 · Production build is clean

- Type: Mandatory
- Applies to: all apps
- Check: the production build profile doesn't include a dev client, debug menus, sitemaps or test routes, staging endpoints, verbose logging, or test credentials. Check the environment switch (`APP_ENV`, flavors, schemes) actually selects production for the store build, including for OTA updates.
- Pass: the store profile resolves to production config.
- Fix: fix the profile and environment gating.
- Auto-fixable: Yes
- Covers: APL-QUAL-001, Google Store Listing & Metadata and Minimum Functionality policies
- Last verified: 2026-12-02

### XP-QUAL-002 · Crash-free launch and main flows

- Type: Mandatory (both stores reject apps that crash in review)
- Applies to: all apps
- Check: launch path errors that depend on configuration (missing env values in production, required native modules missing from the build, unhandled promise rejections on startup). Crash reporting configured for release.
- Pass: no known launch crash; crash reporting present.
- Fix: case by case.
- Auto-fixable: Partial
- Source: App Review Guidelines 2.1 · https://developer.android.com/topic/performance/vitals
- Last verified: 2026-12-02

### XP-META-001 · Store metadata consistency

- Type: Mandatory
- Applies to: all apps
- Check: can't be checked from code. Compare what the code knows (app name, supported devices, languages from translation files, features) with what the user says is in the listings.
- Pass: screenshots match the current app and the required device sizes; the description doesn't promise missing features; no mentions of the other platform (Apple 2.3.10); the app name in the bundle matches the listing; listing languages are actually supported in the app.
- Fix: manual console update.
- Auto-fixable: No
- Source: App Review Guidelines 2.3 · https://support.google.com/googleplay/android-developer/answer/9898842
- Last verified: 2026-12-02

### XP-SDK-001 · Third-party SDK inventory

- Type: Mandatory (input for the privacy forms) · Recommendation (hygiene)
- Applies to: all apps
- Check: list every SDK that collects data or touches the network (analytics, crash reporting, ads, attribution, auth, payments, chat, maps, AI). For each one: version, whether it's on Apple's privacy-manifest SDK list, whether the version ships a privacy manifest, the data it collects, and whether it adds permissions or `AD_ID`. Flag abandoned packages (no release in two years) and packages with known store-compliance issues.
- Pass: inventory complete and consistent with APL-PRIV-002/004 and GPL-PRIV-001.
- Fix: upgrade, replace, or remove. Include the inventory in the report so the user can fill in the consoles.
- Auto-fixable: Partial
- Source: https://developer.apple.com/support/third-party-SDK-requirements/ · https://support.google.com/googleplay/android-developer/answer/10787469
- Last verified: 2026-12-02
