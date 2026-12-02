# Google Play requirements catalog

IDs use the prefix `GPL-<AREA>-<nnn>`. Types and the entry template are the same as in `apple.md`.

---

## Build and toolchain

### GPL-SDK-001 · Target API level for new apps and updates

- Type: Mandatory (since 2026-08-31)
- Applies to: every new app and every app update
- Check: `targetSdkVersion` of the release variant (Gradle `defaultConfig`, `expo-build-properties` `android.targetSdkVersion`, the Expo SDK default, Flutter `flutter.targetSdkVersion`). Confirm on the final merged value, not only on what is declared (see the detector files).
- Pass: phone and tablet apps target **Android 16 (API 36)** or higher. Wear OS and Android Automotive target API 35 or higher. Android TV and Android XR target API 34 or higher.
- Fix: raise `targetSdkVersion` (and `compileSdkVersion`), then review the behavior changes for each API level skipped. In Expo, prefer the Expo SDK version that ships that default.
- Auto-fixable: Partial (config yes; behavior changes need testing)
- Source: https://support.google.com/googleplay/android-developer/answer/11926878
- Last verified: 2026-12-02

### GPL-SDK-002 · Visibility of existing apps that aren't updated

- Type: Mandatory
- Applies to: published apps that aren't updated
- Check: the target API of the version live on Play (ask the user, or check the Play Console).
- Pass: it targets an API level within two years of the latest major Android release. Otherwise new users on newer Android versions can't find it. The extension window to keep distributing to everyone ended on 2026-11-01.
- Fix: ship an update that meets GPL-SDK-001.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/16561298
- Last verified: 2026-12-02

### GPL-SDK-003 · Next yearly target API bump

- Type: Watch
- Applies to: all apps
- Check: Google raises the target every year around August 31 to the previous year's release. Expect API 37 around August 2027. Search the policy announcements before reporting a date. Several 2026 policies already add obligations for apps targeting API 37 (see GPL-PERM-001 and GPL-PERM-004), so the bump also triggers new Play Console declarations.
- Pass: upgrade path known.
- Fix: plan the framework upgrade.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/announcements/13412212
- Last verified: 2026-12-02

### GPL-BUILD-001 · Android App Bundle and 64-bit

- Type: Mandatory
- Applies to: all new apps and updates
- Check: the store build produces an `.aab` (EAS `buildType: app-bundle`, `bundleRelease`, `flutter build appbundle`). Any native libraries include `arm64-v8a` (and `x86_64` if x86 is shipped).
- Pass: AAB and 64-bit libraries present.
- Fix: switch the build output, or rebuild the native dependency.
- Auto-fixable: Yes (output format) · No (third-party prebuilt binaries)
- Source: https://support.google.com/googleplay/android-developer/answer/17492799
- Last verified: 2026-12-02

### GPL-BUILD-002 · 16 KB memory page size support

- Type: Upcoming (phones and tablets: updates blocked after **2027-02-01**). Mandatory for Android TV since 2026-08-01 and for Wear OS since 2026-09-15.
- Applies to: apps with native code (`.so` files), targeting Android 15+. React Native, Expo, and Flutter apps always ship native code.
- Check: on a release APK (for an AAB, build one with `bundletool build-apks --mode=universal`), run two separate checks:
  1. **ELF alignment** of every `.so`: each `LOAD` segment must have `Align` ≥ 2\*\*14 (16 KB). Use the `check_elf_alignment.sh` script from the Android guide, `llvm-objdump -p lib.so | grep LOAD`, or Android Studio's APK Analyzer (Alignment column).
  2. **ZIP alignment** of the uncompressed `.so` entries in the APK: `zipalign -c -P 16 -v 4 app.apk`.

  `zipalign` only checks offsets inside the ZIP. It doesn't detect libraries linked with 4 KB segments, so it never proves compliance on its own. Without a build artifact, check that the versions of the framework, AGP (≥ 8.5.1), NDK (≥ r28), and native libraries are ones that announced 16 KB support, and keep the status `Unverified`.

- Pass: both checks pass for every `.so` in the release artifact.
- Fix: upgrade AGP/NDK and the native libraries (or the framework version that bundles them). Rebuild any custom native code with `-Wl,-z,max-page-size=16384`.
- Auto-fixable: Partial
- Source: https://developer.android.com/guide/practices/page-sizes · https://support.google.com/googleplay/android-developer/answer/17492799
- Notes: older Google posts gave 2025-11-01; the current page says 2027-02-01. Re-verify on each audit.
- Last verified: 2026-12-02

### GPL-BUILD-003 · Signing and Play App Signing

- Type: Mandatory
- Applies to: all apps
- Check: the release build is signed with an upload key and isn't signed with the debug keystore (`signingConfig signingConfigs.debug` in the `release` build type is a common template leftover). Keystores, `.jks`, and passwords are not committed (`git ls-files | grep -E '\.(jks|keystore|p12)$'`, plus a grep for `storePassword`).
- Pass: release uses a real upload key from CI secrets or EAS credentials. Play App Signing enabled.
- Fix: configure release signing. Move secrets to CI or EAS credentials.
- Auto-fixable: Partial (never generate or rotate keys without explicit confirmation)
- Source: https://developer.android.com/studio/publish/app-signing
- Last verified: 2026-12-02

### GPL-BUILD-004 · Version code increases

- Type: Mandatory
- Applies to: all uploads
- Check: `versionCode` source (Gradle, `app.json` `android.versionCode`, EAS `appVersionSource: remote` + `autoIncrement`, Flutter `version: x.y.z+N`).
- Pass: managed automatically, or bumped as part of the release process.
- Fix: enable auto-increment.
- Auto-fixable: Yes
- Source: https://developer.android.com/studio/publish/versioning
- Last verified: 2026-12-02

## Developer account and console

### GPL-ACCT-000 · Android developer verification

- Type: Mandatory (Play-distributed apps not registered by 2026-09-30 are removed)
- Applies to: all developer accounts
- Check: can't be checked from code. Ask the user to confirm in Play Console that identity verification is complete and that the package name is registered.
- Pass: verified, package registered.
- Fix: manual console task.
- Auto-fixable: No
- Source: https://support.google.com/android-developer-console/answer/16561738
- Last verified: 2026-12-02

### GPL-ACCT-002 · Trader status declared in Play Console

- Type: Mandatory (from November 2026)
- Applies to: all developer accounts
- Check: can't be checked from code.
- Pass: trader status declared in Play Console.
- Fix: manual console task.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/18100766
- Last verified: 2026-12-02

### GPL-TEST-001 · Closed testing before production for new personal accounts

- Type: Conditional
- Applies to: personal developer accounts created after November 2023, before their first production release
- Check: can't be checked from code. Ask about the account type and creation date.
- Pass: a closed test ran with at least 12 opted-in testers for 14 consecutive days, and production access was granted.
- Fix: run the closed test. Plan for the two weeks in the release schedule.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/14151465
- Last verified: 2026-12-02

## Permissions and sensitive APIs

### GPL-PERM-001 · Restricted permissions are justified and declared

- Type: Conditional (Mandatory when present)
- Applies to: apps whose **merged release manifest** contains any of: `ACCESS_BACKGROUND_LOCATION`, `READ_SMS`/`SEND_SMS`/`RECEIVE_SMS`, `READ_CALL_LOG`, `QUERY_ALL_PACKAGES`, `MANAGE_EXTERNAL_STORAGE`, `REQUEST_INSTALL_PACKAGES`, `USE_FULL_SCREEN_INTENT`, `USE_EXACT_ALARM`/`SCHEDULE_EXACT_ALARM`, `BIND_ACCESSIBILITY_SERVICE`, `BIND_VPN_SERVICE`, `READ_MEDIA_IMAGES`/`READ_MEDIA_VIDEO`, `FOREGROUND_SERVICE_*`, Health Connect permissions, the local network permission (when targeting API 37+)
- Check: read the merged release manifest (see detectors). For each restricted permission, find the feature that needs it. Libraries often add permissions the app doesn't need.
- Pass: every restricted permission maps to a core feature and has a Play Console declaration. Photos and videos: use the system photo picker unless broad access is core to the app. Exact alarms: `USE_EXACT_ALARM` only for alarm-clock or calendar apps. Foreground services: geofencing is no longer an approved use case (use the Geofence API). Local network: apps targeting API 37+ need a declaration and must show device pickers are insufficient. Call log: from **2027-01-27**, phone-call account verification is no longer an allowed use of `READ_CALL_LOG` (use the SMS User Consent API or another alternative).
- Fix: remove unused permissions (`tools:node="remove"`, Expo `android.blockedPermissions`), switch to the photo picker, or prepare the declaration text.
- Auto-fixable: Yes (removals) · No (declarations)
- Source: https://support.google.com/googleplay/android-developer/answer/16558241 · https://support.google.com/googleplay/android-developer/answer/16935362 · https://support.google.com/googleplay/android-developer/answer/13392821 · https://support.google.com/googleplay/android-developer/answer/18100766
- Last verified: 2026-12-02

### GPL-PERM-004 · Location uses the minimum scope

- Type: Upcoming (mandatory from **2027-01-27**)
- Applies to: apps requesting `ACCESS_FINE_LOCATION` or `ACCESS_COARSE_LOCATION`
- Check: which location permissions the merged manifest requests, and what the features using location actually need (precise position all the time, or approximate / once).
- Pass: the minimum scope is used. Apps that keep `ACCESS_FINE_LOCATION` complete a Play Console declaration explaining why coarse location or the location button isn't enough. Apps targeting API 37+ must use the Android location button for one-time or infrequent requests.
- Fix: downgrade to coarse location or the location button where possible; otherwise prepare the declaration.
- Auto-fixable: Partial (permission downgrade) · No (declaration)
- Source: https://support.google.com/googleplay/android-developer/answer/18100766 · https://support.google.com/googleplay/android-developer/answer/16926792
- Last verified: 2026-12-02

### GPL-PERM-005 · Contacts access uses the Contact Picker

- Type: Conditional (in force since the April 15, 2026 and October 29, 2026 policy announcements)
- Applies to: apps requesting `READ_CONTACTS` or `WRITE_CONTACTS`
- Check: the merged manifest for contacts permissions, and the feature using them (`expo-contacts`, `react-native-contacts`, `flutter_contacts`).
- Pass: apps that only need some contacts use the Android Contact Picker or narrowly scoped intents. Broad access only for core functionality, with a Play Console declaration.
- Fix: switch to the Contact Picker, or prepare the declaration.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/16926792 · https://support.google.com/googleplay/android-developer/answer/18100766
- Last verified: 2026-12-02

### GPL-PERM-002 · Advertising ID declaration

- Type: Conditional
- Applies to: apps whose merged manifest has `com.google.android.gms.permission.AD_ID` (added by ads, Firebase Analytics, and attribution SDKs)
- Check: whether the permission is present and whether the app actually needs the advertising ID.
- Pass: present only when needed, and the Advertising ID declaration in Play Console matches.
- Fix: remove the permission if unused. Otherwise flag the console declaration.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/6048248
- Last verified: 2026-12-02

### GPL-PERM-003 · Prominent disclosure for sensitive data

- Type: Conditional
- Applies to: apps collecting personal or sensitive data in ways the user might not expect (background location, contacts, installed apps, etc.)
- Check: an in-app disclosure screen shown before the runtime permission prompt, describing the data and its use.
- Pass: the disclosure exists and precedes the prompt.
- Fix: add a pre-permission screen.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/11150561
- Last verified: 2026-12-02

## Privacy and accounts

### GPL-PRIV-001 · Data safety form matches the app

- Type: Mandatory
- Applies to: all apps
- Check: can't be checked from code. Build the expected answers from the SDK inventory, the permissions, and the backend calls, and give that list to the user.
- Pass: the Play Console Data safety answers match.
- Fix: manual console update.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/10787469
- Last verified: 2026-12-02

### GPL-ACCT-001 · Account deletion in the app and on the web

- Type: Conditional
- Applies to: apps that let users create an account
- Check: same in-app check as APL-ACCT-001, plus a **web** URL where users can ask to delete their account and data without reinstalling the app (entered in Play Console).
- Pass: in-app path present and web URL available.
- Fix: in-app flow (see XP-ACCT-001), plus a web page or form (out of the repo's scope; flag it).
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/13327111
- Last verified: 2026-12-02

## Payments

### GPL-PAY-001 · Google Play Billing for digital goods

- Type: Conditional
- Applies to: apps selling digital goods or subscriptions
- Check: same classification as APL-PAY-001. Alternative billing and external offers exist only in some regions and programs; re-read the payments policy.
- Pass: Play Billing for digital goods, or an enrolled alternative program.
- Fix: business decision.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/9858738
- Last verified: 2026-12-02

### GPL-PAY-002 · Play Billing Library version

- Type: Conditional (Mandatory when billing is used)
- Applies to: apps that include `com.android.billingclient:billing` directly or through a wrapper (RevenueCat, `react-native-iap`, `expo-iap`, `in_app_purchase`)
- Check: the resolved Billing Library version (`./gradlew :app:dependencies | grep billing`, or the wrapper's changelog).
- Pass: at or above the minimum on the deprecation page (re-verify; Google requires a new major version roughly every year by August 31).
- Fix: upgrade the wrapper.
- Auto-fixable: Partial
- Source: https://developer.android.com/google/play/billing/deprecation-faq
- Last verified: 2026-12-02

### GPL-PAY-003 · Subscription disclosures, including eligibility-based discounts

- Type: Conditional
- Applies to: apps with subscriptions; the discount part applies to plans with ongoing eligibility (student, senior, etc.)
- Check: the purchase screen shows price, period, and how to cancel. For eligibility-based discounts: the eligibility criteria, the verification process, and what the price and benefits become when eligibility ends.
- Pass: all disclosed before purchase.
- Fix: add the missing text.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/18100766 · https://support.google.com/googleplay/android-developer/answer/9858738
- Last verified: 2026-12-02

### GPL-PAY-004 · Japan payments authorization

- Type: Conditional (deadline **2026-12-01**, now past)
- Applies to: developers who sell into or out of Japan
- Check: can't be checked from code. Ask whether the app is sold in Japan.
- Pass: authorization form completed in Play Console. Otherwise payments are held globally.
- Fix: manual console task.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/18100766
- Last verified: 2026-12-02

## Content and quality

### GPL-CONTENT-001 · Content rating, target audience, and Families policy

- Type: Mandatory
- Applies to: all apps; Families policy only when children are in the target audience
- Check: can't be checked from code. Collect inputs (UGC, chat, location sharing, ads, purchases). If children are in the audience, check ads and analytics SDKs against the Families self-certified SDK list.
- Pass: IARC questionnaire and target audience completed in Play Console, consistent with the app.
- Fix: manual console update; SDK changes if Families applies.
- Auto-fixable: No
- Source: https://support.google.com/googleplay/android-developer/answer/9893335
- Last verified: 2026-12-02

### GPL-CONTENT-002 · User-generated content moderation

- Type: Conditional
- Applies to: apps with UGC
- Check: same as APL-UGC-001.
- Pass: report, block, and moderation present, and the terms of service forbid objectionable content.
- Fix: same as APL-UGC-001.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/9876937
- Last verified: 2026-12-02

### GPL-QUAL-001 · Technical quality thresholds

- Type: Recommendation (visibility impact)
- Applies to: published apps
- Check: can't be checked from code. Ask the user for Android vitals: user-perceived crash rate and ANR rate.
- Pass: below Google's bad behavior thresholds (check the current values on the source page).
- Fix: crash and ANR work.
- Auto-fixable: No
- Source: https://developer.android.com/topic/performance/vitals
- Last verified: 2026-12-02

### GPL-QUAL-002 · Memory and code optimization thresholds

- Type: Upcoming (compliance deadline February 2027)
- Applies to: all apps
- Check: Google announced new app quality requirements on memory and code optimization, with a February 2027 deadline, but the exact thresholds weren't in the announcement. Look up the current thresholds (start from the Play Console technical quality requirements page) before reporting. From code, check release minification/shrinking (`minifyEnabled`/`isMinifyEnabled`, `shrinkResources`, Hermes for RN) and obvious memory risks (large images not downsampled).
- Pass: within the published thresholds.
- Fix: case by case.
- Auto-fixable: Partial
- Source: https://support.google.com/googleplay/android-developer/answer/18100766 · https://support.google.com/googleplay/android-developer/answer/17492799
- Last verified: 2026-12-02 (thresholds not verified)

### GPL-UX-001 · Edge-to-edge and predictive back

- Type: Recommendation (behavior forced by target API 35/36)
- Applies to: apps targeting API 35+
- Check: screens handle system-bar insets (safe-area handling on every screen, no content under the status or navigation bar). Back handling uses the supported APIs (no `onBackPressed` overrides that break predictive back on API 36).
- Pass: insets handled, back behavior correct.
- Fix: add safe-area handling; migrate back handlers.
- Auto-fixable: Partial
- Source: https://developer.android.com/about/versions/15/behavior-changes-15 · https://developer.android.com/about/versions/16/behavior-changes-16
- Last verified: 2026-12-02
