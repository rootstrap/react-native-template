# Flutter detector

Also load `native-ios.md` and `native-android.md`: the `ios/` and `android/` folders of a Flutter project are source.

## Resolve the effective config

- `flutter --version` and the `environment.sdk` / `flutter` constraints in `pubspec.yaml`.
- `flutter pub deps --style=compact` for the dependency tree.
- `android/app/build.gradle(.kts)`: `targetSdk = flutter.targetSdkVersion` means the value comes from the Flutter SDK in use. Resolve it with `./gradlew :app:properties | grep -i sdk` from `android/`, or look it up in the Flutter release notes.
- `flutter build appbundle --release` / `flutter build ipa` produce the store artifacts. These are full builds; ask first.

## Where to look, by requirement area

| Area                     | Requirement IDs            | Location / command                                                                                                                      | Notes                                                                                 |
| ------------------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Target/compile SDK       | GPL-SDK-001                | `android/app/build.gradle(.kts)`; Flutter SDK defaults                                                                                  |                                                                                       |
| Deployment target        | APL-BUILD-003              | `ios/Podfile` `platform :ios`, `ios/Runner.xcodeproj` `IPHONEOS_DEPLOYMENT_TARGET`                                                      |                                                                                       |
| Version                  | GPL-BUILD-004              | `pubspec.yaml` `version: x.y.z+build`                                                                                                   |                                                                                       |
| SDK inventory            | XP-SDK-001                 | `pubspec.yaml` (`firebase_*`, `google_mobile_ads`, `purchases_flutter`, `in_app_purchase`, `appsflyer_sdk`, …)                          |                                                                                       |
| Permissions              | APL-PRIV-001, GPL-PERM-001 | `permission_handler` usage plus the `ios/Podfile` `GCC_PREPROCESSOR_DEFINITIONS` permission macros; `Info.plist`; `AndroidManifest.xml` | `permission_handler` needs the Podfile macros to strip unused permission code on iOS. |
| Account / payments / UGC | as in the catalog          | `lib/` screens and services                                                                                                             |                                                                                       |
| Secure storage           | XP-SEC-003                 | `flutter_secure_storage` vs `shared_preferences`/`hive` for tokens                                                                      |                                                                                       |
| Accessibility            | XP-A11Y-001                | `Semantics`, `tooltip` on `IconButton`, `MediaQuery.textScaler` overrides                                                               |                                                                                       |
| Debug gating             | XP-QUAL-001                | `kDebugMode`/`kReleaseMode`, flavors (`--flavor`, `--dart-define`)                                                                      |                                                                                       |
| 16 KB                    | GPL-BUILD-002              | Flutter version (16 KB support landed in 3.27+ engine builds; re-verify), plugin `.so` files                                            |                                                                                       |

## Stack-specific pitfalls

- `flutter.targetSdkVersion` silently follows the SDK. An old Flutter version means an old target.
- Plugins with native SDKs (`google_mobile_ads`, `firebase_analytics`) add `AD_ID` and privacy-manifest obligations.

## Fix conventions

- `flutter pub add` / `flutter pub upgrade --major-versions` only with approval for major bumps.
- Run `flutter analyze` and `flutter test` after changes.
