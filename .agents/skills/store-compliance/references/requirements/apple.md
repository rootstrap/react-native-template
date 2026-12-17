# Apple App Store requirements catalog

IDs use the prefix `APL-<AREA>-<nnn>`. Never reuse a retired ID; mark it `Retired` instead.

Types:

- **Mandatory**: in force today; a miss blocks the upload or certainly fails review.
- **Upcoming**: announced, with a future date. Becomes Mandatory on that date.
- **Conditional**: only applies when the app profile matches (`Applies to`).
- **Recommendation**: best practice; not a rejection reason on its own.
- **Watch**: expected based on a yearly pattern, but not announced. Never report it as a requirement; mention it under Upcoming Requirements as "expected, not announced".

## Entry template

```markdown
### APL-XXX-000 · Title

- Type: Mandatory | Upcoming (effective YYYY-MM-DD) | Conditional | Recommendation | Watch
- Applies to: <who>
- Check: <what to inspect; the stack-specific locations are in the detector files>
- Pass: <what compliant looks like>
- Fix: <typical fix>
- Auto-fixable: Yes | Partial | No
- Source: <URL> (guideline §)
- Last verified: YYYY-MM-DD
```

---

## Build and toolchain

### APL-BUILD-001 · Built with a current Xcode and SDK

- Type: Mandatory (since 2026-04-28)
- Applies to: all iOS/iPadOS/tvOS/visionOS/watchOS uploads
- Check: the Xcode used by the build that produces the store binary. Local: `xcodebuild -version`. EAS: the `image` in `eas.json` for the store profile, mapped through the EAS infrastructure page. CI: the runner image or `xcode-select` step. Fastlane: `xcversion` / `xcodes`.
- Pass: Xcode 26 or later with the iOS 26 SDK or later. As of 2026-10-30 App Store Connect also accepts Xcode 27.2 / iOS 27.2 SDK builds.
- Fix: pin the CI/EAS image to one with Xcode ≥ 26. In Expo projects, make sure the Expo SDK supports that Xcode.
- Auto-fixable: Partial (config change; needs a real build to confirm)
- Source: https://developer.apple.com/support/upcoming-requirements/
- Last verified: 2026-12-02

### APL-BUILD-002 · Next yearly SDK minimum

- Type: Watch
- Applies to: all Apple uploads
- Check: Apple usually raises the minimum SDK every spring to the SDK released the previous fall. Expect Xcode 27 / iOS 27 SDK to become the minimum around April 2027. Search the upcoming-requirements page for an announcement before reporting a date.
- Pass: the toolchain path to Xcode 27 is known (framework version that supports it, CI image available).
- Fix: plan the framework upgrade (for example, the Expo SDK that supports Xcode 27).
- Auto-fixable: No
- Source: https://developer.apple.com/support/upcoming-requirements/
- Last verified: 2026-12-02

### APL-BUILD-003 · Minimum deployment target

- Type: Mandatory (iOS 13+ since 2026-09-09)
- Applies to: iOS/iPadOS
- Check: `IPHONEOS_DEPLOYMENT_TARGET`, Podfile `platform :ios`, `expo-build-properties` `ios.deploymentTarget`, Flutter `ios/Podfile` and `Runner.xcodeproj`.
- Pass: ≥ iOS 13, and within the range the Xcode in use supports (Apple's Xcode page lists iOS 15 as the floor for Xcode 27.x). Also ≥ the minimum required by the framework version.
- Fix: raise the deployment target. Mention the user-reach trade-off.
- Auto-fixable: Yes
- Source: https://developer.apple.com/support/upcoming-requirements/ · https://developer.apple.com/xcode/system-requirements/
- Last verified: 2026-12-02

### APL-BUILD-004 · Export compliance declared

- Type: Mandatory
- Applies to: all apps
- Check: `ITSAppUsesNonExemptEncryption` in `Info.plist` (Expo: `ios.config.usesNonExemptEncryption` or `ios.infoPlist`). Look for custom or non-standard crypto (OpenSSL builds, custom ciphers) that would make `false` incorrect.
- Pass: the key is set and matches reality (HTTPS and OS crypto only → `false`).
- Fix: set the key. If the app uses non-exempt encryption, flag it for legal (documentation is needed in App Store Connect).
- Auto-fixable: Partial
- Source: https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations
- Last verified: 2026-12-02

### APL-BUILD-005 · App icon and launch screen

- Type: Mandatory
- Applies to: all apps
- Check: a 1024×1024 marketing icon exists, has no transparency, and is not a placeholder (framework default icon). A launch screen or storyboard is configured.
- Pass: real icon, no alpha channel, launch screen present.
- Fix: replace the assets (needs design input). Strip alpha with `sips`/ImageMagick if that is the only problem.
- Auto-fixable: Partial (alpha removal only)
- Source: https://developer.apple.com/design/human-interface-guidelines/app-icons
- Last verified: 2026-12-02

### APL-BUILD-006 · iPad support is real if declared

- Type: Conditional
- Applies to: apps with `supportsTablet: true` / `TARGETED_DEVICE_FAMILY` including `2`
- Check: the layouts work at iPad sizes (no stretched phone UI, no clipped content), and orientation settings make sense on iPad (iPad apps generally need to support all orientations unless `UIRequiresFullScreen`).
- Pass: iPad layouts considered, or iPad support deliberately disabled.
- Fix: either support iPad layouts or turn off tablet support (this removes iPad from distribution; confirm with the user).
- Auto-fixable: Partial
- Source: App Review Guidelines 2.4.1
- Last verified: 2026-12-02

## Privacy

### APL-PRIV-001 · Purpose strings for every protected resource

- Type: Mandatory
- Applies to: apps that use camera, microphone, photos, location, contacts, calendars, reminders, Bluetooth, motion, health, speech, Face ID, local network, tracking, or NFC
- Check: map every protected API the code and the native dependencies use to an `NS*UsageDescription` key. Dependencies count: a library that links an API can trigger an upload rejection (ITMS-90683) even if the app never calls it. Read the strings themselves.
- Pass: every needed key is present, and each one explains concretely why the app needs the data ("Used to scan receipts", not "This app needs camera access"). Strings are localized if the app is.
- Fix: add or rewrite the keys (Expo: `ios.infoPlist` or the library's config plugin options).
- Auto-fixable: Partial (keys yes; wording needs product review)
- Source: App Review Guidelines 5.1.1(ii)
- Last verified: 2026-12-02

### APL-PRIV-002 · Privacy manifest and required-reason APIs

- Type: Mandatory
- Applies to: all apps
- Check: the app has a `PrivacyInfo.xcprivacy` (Expo: `ios.privacyManifests` in app config) that declares the required-reason API categories the app and its dependencies use (`NSPrivacyAccessedAPICategoryUserDefaults`, `FileTimestamp`, `SystemBootTime`, `DiskSpace`, `ActiveKeyboards`), plus tracking domains and collected data types. Third-party SDKs on Apple's list must ship their own manifest (and a signature if they are binary). For React Native, `UserDefaults`, `FileTimestamp`, and `SystemBootTime` are almost always used by RN core or common libraries.
- Pass: the manifest exists, covers every category used, and its data types match the App Privacy details.
- Fix: add or complete the manifest. Update the listed SDKs to versions that ship manifests.
- Auto-fixable: Partial (manifest yes; data-type accuracy needs product confirmation)
- Source: https://developer.apple.com/documentation/bundleresources/privacy-manifest-files · https://developer.apple.com/support/third-party-SDK-requirements/
- Last verified: 2026-12-02

### APL-PRIV-003 · App Tracking Transparency

- Type: Conditional
- Applies to: apps that track users across apps or websites owned by other companies (ad SDKs with IDFA, attribution SDKs, data brokers), or that read the IDFA
- Check: tracking SDKs in dependencies, `AdSupport`/IDFA usage, `NSUserTrackingUsageDescription`, and whether the ATT prompt is requested before any tracking starts.
- Pass: no tracking, or the ATT prompt appears before tracking, with a purpose string, and tracking stops when the user declines.
- Fix: add the ATT request flow (Expo: `expo-tracking-transparency`) and gate SDK initialization on it.
- Auto-fixable: Partial
- Source: https://developer.apple.com/app-store/user-privacy-and-data-use/ · App Review Guidelines 5.1.2
- Last verified: 2026-12-02

### APL-PRIV-004 · App Privacy details in App Store Connect

- Type: Mandatory
- Applies to: all apps
- Check: can't be checked from code. Build the expected answer from the SDK inventory and the data the app sends to its backend, and give the user that list to compare with App Store Connect.
- Pass: App Store Connect answers match the inventory and the privacy manifest.
- Fix: manual console update.
- Auto-fixable: No
- Source: https://developer.apple.com/app-store/app-privacy-details/
- Last verified: 2026-12-02

### APL-PRIV-005 · Disclosure before sharing personal data with third-party AI

- Type: Conditional
- Applies to: apps that send personal data to third-party AI services (LLM APIs, AI SDKs)
- Check: network calls or SDKs that send user content or personal data to external AI providers, and whether the app discloses that and asks for permission first.
- Pass: clear disclosure and consent before the data is shared.
- Fix: add a disclosure and consent step; update the privacy policy.
- Auto-fixable: Partial
- Source: App Review Guidelines 5.1.2(i): "You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so."
- Last verified: 2026-12-02

## Accounts and sign-in

### APL-ACCT-001 · In-app account deletion

- Type: Conditional
- Applies to: apps that let users create an account
- Check: find sign-up flows (screens, API hooks such as `sign-up`, `register`, auth providers). Then find a deletion path in the app: a screen, a button, and an API call that deletes the account (not just logs out or deactivates). A link to a website is acceptable only if it leads directly to deletion.
- Pass: the user can start and complete account deletion from inside the app.
- Fix: add a "Delete account" entry in settings, with a confirmation step, the API call, and token cleanup. Needs a backend endpoint; ask the user whether it exists.
- Auto-fixable: Partial (UI and client; the backend must exist)
- Source: https://developer.apple.com/support/offering-account-deletion-in-your-app/ · App Review Guidelines 5.1.1(v)
- Last verified: 2026-12-02

### APL-ACCT-002 · Sign in with Apple, or an equivalent privacy-preserving option

- Type: Conditional
- Applies to: apps that offer third-party or social login (Google, Facebook, etc.) as the primary account
- Check: social login SDKs and buttons, and whether an option meeting guideline 4.8 is offered (Sign in with Apple qualifies).
- Pass: the option is offered, or the app is exempt (own account system only, enterprise or education login, government ID, client app for a specific third-party service).
- Fix: add Sign in with Apple (Expo: `expo-apple-authentication`, plus the entitlement).
- Auto-fixable: Partial
- Source: App Review Guidelines 4.8
- Last verified: 2026-12-02

### APL-ACCT-003 · Reviewer access

- Type: Conditional
- Applies to: apps with login or gated features
- Check: can't be checked from code. Note the gated features and the backend environment the production build points to.
- Pass: demo credentials and notes are in App Store Connect review info, and the backend is reachable from outside the company network.
- Fix: manual checklist item.
- Auto-fixable: No
- Source: App Review Guidelines 2.1
- Last verified: 2026-12-02

## Payments

### APL-PAY-001 · In-App Purchase for digital goods

- Type: Conditional
- Applies to: apps that unlock digital content, features, or subscriptions
- Check: payment SDKs (Stripe, Braintree, PayPal, web checkout links), paywalls, and "upgrade" or "buy" flows. Classify what's sold: digital (IAP required) or physical goods/services (IAP not allowed). Look for buttons or links that send users to an external purchase for digital goods.
- Pass: digital goods use StoreKit/IAP (directly or through RevenueCat, `expo-iap`, `react-native-iap`). External-purchase links only where the current guidelines allow them for that storefront.
- Fix: route digital purchases through IAP, or remove external purchase calls to action. Storefront rules (US, EU, Japan, South Korea, and others) change often, so re-read guidelines 3.1.1, 3.1.1(a), and 3.1.3 before advising.
- Auto-fixable: No (business decision)
- Source: App Review Guidelines 3.1
- Last verified: 2026-12-02

### APL-PAY-002 · Subscription disclosures

- Type: Conditional
- Applies to: apps with auto-renewable subscriptions
- Check: the paywall shows the price, the billing period, what's included, links to the Terms of Use (EULA) and the privacy policy, and a "Restore purchases" action.
- Pass: all present on the purchase screen.
- Fix: add the missing elements.
- Auto-fixable: Partial
- Source: App Review Guidelines 3.1.2
- Last verified: 2026-12-02

## Content, rating, and metadata

### APL-RATE-001 · Age rating questionnaire is up to date

- Type: Mandatory, plus Upcoming
- Applies to: all apps
- Check: can't be checked from code. Collect the inputs: user-generated content, chat or messaging, social media features, shared location, dating, gambling, mature content, and web access.
- Pass: questionnaire answered in App Store Connect with the 2025 questions (required since 2026-01-31) and the social media capability questions (required since September 2026). The new "Shared Location" and "Dating and Relationships" descriptors are required for updates from mid-November 2026, and **for all apps by 2027-01-12**.
- Fix: manual console update.
- Auto-fixable: No
- Source: https://developer.apple.com/help/app-store-connect/release-notes/ · https://developer.apple.com/news/?id=yxkh08us · https://developer.apple.com/news/?id=tlur8uvi
- Last verified: 2026-12-02

### APL-META-001 · EU trader status

- Type: Conditional (Mandatory for EU distribution)
- Applies to: apps distributed in EU storefronts
- Check: can't be checked from code.
- Pass: the Digital Services Act trader status is declared in App Store Connect.
- Fix: manual console update.
- Auto-fixable: No
- Source: https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/
- Last verified: 2026-12-02

### APL-UGC-001 · User-generated content safeguards

- Type: Conditional
- Applies to: apps where users post content others can see, or chat
- Check: a way to report content, a way to block users, filtering of objectionable content, and published contact information.
- Pass: all present.
- Fix: add report and block actions (needs backend support).
- Auto-fixable: Partial
- Source: App Review Guidelines 1.2
- Last verified: 2026-12-02

### APL-KIDS-001 · Kids Category and children's data

- Type: Conditional
- Applies to: apps in the Kids Category or directed at children
- Check: third-party analytics or ads SDKs, external links, and purchases without a parental gate.
- Pass: no third-party analytics or ads (narrow exceptions apply), and parental gates in place.
- Fix: remove or replace the SDKs and add parental gates.
- Auto-fixable: No
- Source: App Review Guidelines 1.3, 5.1.4
- Last verified: 2026-12-02

## Behavior and quality

### APL-QUAL-001 · Complete, production-ready build

- Type: Mandatory
- Applies to: all apps
- Check: placeholder text, "lorem ipsum", "beta" or "test" labels, debug menus, dev tools or route sitemaps reachable in production, hard-coded staging URLs, empty screens, and broken links (privacy policy, support, terms).
- Pass: none reachable in the production build configuration.
- Fix: gate behind the production environment, or remove.
- Auto-fixable: Partial
- Source: App Review Guidelines 2.1, 2.3
- Last verified: 2026-12-02

### APL-QUAL-002 · Minimum functionality

- Type: Recommendation (a reviewer-judgment risk)
- Applies to: apps that are mostly a web view, or very thin
- Check: share of the app that is a `WebView` of the company's website, and native value beyond it.
- Pass: the app offers a useful native experience.
- Fix: product decision.
- Auto-fixable: No
- Source: App Review Guidelines 4.2
- Last verified: 2026-12-02

### APL-QUAL-003 · Background modes and entitlements match real use

- Type: Mandatory
- Applies to: apps declaring `UIBackgroundModes` or capabilities (push, location, audio, VoIP, HealthKit, App Groups, Associated Domains)
- Check: every background mode and entitlement has a feature that uses it. Push: `aps-environment` is `production` for store builds.
- Pass: no unused modes or entitlements.
- Fix: remove the unused ones.
- Auto-fixable: Yes
- Source: App Review Guidelines 2.5.4
- Last verified: 2026-12-02

### APL-QUAL-004 · Over-the-air updates stay within the rules

- Type: Conditional
- Applies to: apps using Expo Updates, CodePush, Shorebird, or other OTA mechanisms
- Check: OTA is used for JS/Dart and asset changes only, doesn't change the app's main purpose, and doesn't enable features hidden from review.
- Pass: OTA policy documented; no remote feature switches used to bypass review.
- Fix: process change.
- Auto-fixable: No
- Source: App Review Guidelines 2.5.2, 3.3.1(b) of the Developer Program License Agreement
- Last verified: 2026-12-02

### APL-QUAL-005 · Accessibility Nutrition Labels

- Type: Recommendation
- Applies to: all apps
- Check: whether the app supports VoiceOver, larger text, dark interface, differentiate without color, sufficient contrast, reduced motion, captions. Base the answers on code evidence (see XP-A11Y-001).
- Pass: labels declared in App Store Connect and accurate.
- Fix: manual console update, plus fixes from XP-A11Y-001.
- Auto-fixable: No
- Source: https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels/
- Last verified: 2026-12-02
