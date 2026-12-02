# Detectors

A detector file tells the audit **where** each requirement's evidence lives for one stack. The requirement catalog says _what_ to check; detectors say _where and how_. Load every detector whose detection rule matches. Stacks layer: Expo builds on React Native, which builds on native iOS and Android.

## Detection

Check in this order and load every match:

| Signal                                                                                  | Stack                | Load                                                                                                             |
| --------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `package.json` depends on `expo`                                                        | Expo                 | `expo.md`, `react-native.md`                                                                                     |
| `package.json` depends on `react-native`                                                | React Native         | `react-native.md`                                                                                                |
| `pubspec.yaml` with a `flutter:` SDK dependency                                         | Flutter              | `flutter.md`                                                                                                     |
| `ios/` or `*.xcodeproj` / `*.xcworkspace` committed to git (`git ls-files ios \| head`) | Native iOS layer     | `native-ios.md`                                                                                                  |
| `android/` or `build.gradle(.kts)` with `com.android.application` committed to git      | Native Android layer | `native-android.md`                                                                                              |
| `Package.swift` / `*.xcodeproj` only, no JS/Dart                                        | Native iOS app       | `native-ios.md`                                                                                                  |
| `settings.gradle(.kts)` only, no JS/Dart                                                | Native Android app   | `native-android.md`                                                                                              |
| Anything else (Capacitor, .NET MAUI, Kotlin Multiplatform, Unity…)                      | Unknown              | Both native detectors on the generated native projects, and note in the report that no dedicated detector exists |

**Generated vs. source native folders.** In Expo CNG projects (`ios/` and `android/` are git-ignored), the native folders are build output. Read config through the Expo detector and never edit generated folders. In bare projects, the native folders are source.

## Detector template

```markdown
# <Stack> detector

## Resolve the effective config

<command(s) that print the final, merged configuration, and their caveats>

## Where to look, by requirement area

| Area      | Requirement IDs            | Location / command | Notes |
| --------- | -------------------------- | ------------------ | ----- |
| Toolchain | APL-BUILD-001, GPL-SDK-001 | …                  | …     |
| …         |                            |                    |       |

## Stack-specific pitfalls

<known traps that cause rejections for this stack>

## Fix conventions

<how fixes are applied in this stack: config plugins vs. native edits, dependency install command, etc.>
```
