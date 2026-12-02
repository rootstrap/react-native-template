# Native Android detector

Applies to native apps and to the committed `android/` folder of bare React Native and Flutter projects. For Expo CNG projects, apply it only to a throwaway prebuild output (see `expo.md`).

## Resolve the effective config

- Gradle files: `build.gradle(.kts)` at root and in `app/`, `gradle/libs.versions.toml`, `gradle.properties`, `gradle/wrapper/gradle-wrapper.properties`.
- From `android/`: `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` for the resolved dependency tree (needs a JDK; takes a while).
- **Merged manifest:** `./gradlew :app:processReleaseMainManifest`, then read `app/build/intermediates/merged_manifests/release/**/AndroidManifest.xml` (path varies by AGP version; `find app/build -name AndroidManifest.xml -path "*merged*release*"`). This is the only reliable source for permissions. Running it creates build output, so tell the user.
- With a built AAB/APK: `bundletool dump manifest --bundle=app.aab`, or `aapt2 dump permissions app.apk`.

## Where to look, by requirement area

| Area                   | Requirement IDs   | Location                                                                                                                                                                          | Notes                                                                    |
| ---------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| target/compile/min SDK | GPL-SDK-001       | `app/build.gradle` `defaultConfig`, root `ext { targetSdkVersion }`, version catalog                                                                                              | Resolve variables to numbers.                                            |
| AGP / NDK              | GPL-BUILD-002     | `com.android.tools.build:gradle` / plugin version; `ndkVersion`                                                                                                                   | AGP ≥ 8.5.1 and NDK ≥ r28 align to 16 KB by default.                     |
| Native libraries       | GPL-BUILD-001/002 | ELF: `check_elf_alignment.sh app.apk` or `llvm-objdump -p lib.so \| grep LOAD` (Align ≥ 2\*\*14). ZIP: `zipalign -c -P 16 -v 4 app.apk`. List: `unzip -l app.aab \| grep '\.so$'` | Run both alignment checks; `zipalign` alone doesn't prove 16 KB support. |
| Signing                | GPL-BUILD-003     | `signingConfigs` and `buildTypes.release.signingConfig`                                                                                                                           | `signingConfigs.debug` on release is a Blocker.                          |
| Version                | GPL-BUILD-004     | `versionCode` / `versionName`                                                                                                                                                     |                                                                          |
| Permissions            | GPL-PERM-001/002  | merged release manifest `<uses-permission>`                                                                                                                                       | Strip with `<uses-permission android:name="…" tools:node="remove" />`.   |
| Cleartext              | XP-SEC-002        | `android:usesCleartextTraffic`, `res/xml/network_security_config.xml`                                                                                                             | Debug-only configs belong in `src/debug/`.                               |
| Foreground services    | GPL-PERM-001      | `<service android:foregroundServiceType>`                                                                                                                                         |                                                                          |
| Exported components    | XP-SEC-001        | `android:exported="true"` on activities, receivers, providers without permissions                                                                                                 |                                                                          |
| Debuggable             | XP-QUAL-001       | `android:debuggable`, `buildTypes.release.debuggable`                                                                                                                             |                                                                          |
| Back handling          | GPL-UX-001        | `onBackPressed` overrides; `android:enableOnBackInvokedCallback`                                                                                                                  |                                                                          |

## Stack-specific pitfalls

- Template release build types signed with the debug key.
- Libraries merging `QUERY_ALL_PACKAGES`, `REQUEST_INSTALL_PACKAGES`, or storage permissions.
- `minifyEnabled false` in release isn't a policy issue, but it increases size and exposes code (Recommendation).

## Fix conventions

- Keep changes in `src/main` unless they must be debug- or release-only.
- After changes, run `./gradlew :app:lintRelease` if available, and re-read the merged manifest.
