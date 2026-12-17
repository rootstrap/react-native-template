# Native iOS detector

Applies to native apps and to the committed `ios/` folder of bare React Native and Flutter projects. For Expo CNG projects, apply it only to a throwaway prebuild output (see `expo.md`).

## Resolve the effective config

- `xcodebuild -list -workspace <x>.xcworkspace` (or `-project`) to find schemes and configurations.
- `xcodebuild -showBuildSettings -scheme <scheme> -configuration Release | grep -E "IPHONEOS_DEPLOYMENT_TARGET|SDKROOT|PRODUCT_BUNDLE_IDENTIFIER|CODE_SIGN|TARGETED_DEVICE_FAMILY|SWIFT_VERSION"`. Needs Xcode installed; otherwise read `project.pbxproj`.
- `plutil -p <path>/Info.plist` and `plutil -p <path>/*.entitlements`.
- `xcodebuild -version` for the local Xcode; CI config for the release Xcode.

## Where to look, by requirement area

| Area                 | Requirement IDs | Location                                                                                                                                                                                                | Notes                                                            |
| -------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Xcode / SDK          | APL-BUILD-001   | CI workflow (`runs-on: macos-*`, `xcode-select`), `.xcode-version`, Fastlane `xcodes`                                                                                                                   |                                                                  |
| Deployment target    | APL-BUILD-003   | `project.pbxproj` `IPHONEOS_DEPLOYMENT_TARGET` (every target), `Podfile` `platform :ios`, `Package.swift` `platforms`                                                                                   | Mismatches between targets and pods are common.                  |
| Export compliance    | APL-BUILD-004   | `Info.plist` `ITSAppUsesNonExemptEncryption`                                                                                                                                                            |                                                                  |
| Icons                | APL-BUILD-005   | `Images.xcassets/AppIcon.appiconset`                                                                                                                                                                    | Check the 1024 icon for alpha: `sips -g hasAlpha <file>`.        |
| Purpose strings      | APL-PRIV-001    | `Info.plist` `NS*UsageDescription`, `InfoPlist.strings` per locale                                                                                                                                      |                                                                  |
| Privacy manifest     | APL-PRIV-002    | `PrivacyInfo.xcprivacy` in the app target (and in `Pods/` for dependencies)                                                                                                                             | Check it's in the target's "Copy Bundle Resources".              |
| Required-reason APIs | APL-PRIV-002    | `grep -rE "UserDefaults\|NSUserDefaults\|systemUptime\|mach_absolute_time\|creationDate\|modificationDate\|NSFileSystemFreeSize\|volumeAvailableCapacity\|activeInputModes"` in app sources and `Pods/` |                                                                  |
| Entitlements         | APL-QUAL-003    | `*.entitlements` (`aps-environment`, `com.apple.developer.*`, App Groups, Associated Domains)                                                                                                           |                                                                  |
| Background modes     | APL-QUAL-003    | `Info.plist` `UIBackgroundModes`                                                                                                                                                                        |                                                                  |
| ATS                  | XP-SEC-002      | `Info.plist` `NSAppTransportSecurity`                                                                                                                                                                   |                                                                  |
| iPad / orientation   | APL-BUILD-006   | `TARGETED_DEVICE_FAMILY`, `UISupportedInterfaceOrientations~ipad`, `UIRequiresFullScreen`                                                                                                               |                                                                  |
| Signing              | —               | `CODE_SIGN_STYLE`, `DEVELOPMENT_TEAM`, provisioning in Fastlane `match` / CI                                                                                                                            | Report only; never change signing without explicit confirmation. |

## Stack-specific pitfalls

- ITMS-90683 (missing purpose string) is triggered by a linked framework referencing the API, not by actual use.
- A privacy manifest that isn't in the target's resources doesn't count.
- `aps-environment` = `development` in the release entitlements file.

## Fix conventions

- Edit `Info.plist` and entitlements with `plutil` or careful text edits. Keep `project.pbxproj` edits minimal and prefer doing them through Xcode-compatible tools.
- Run `pod install` after Podfile changes (bare RN/Flutter).
