# Android preview distribution

- The separately installed preview channel is `com.alexking.skillrpg.preview`.
- The original app package and the old debug-test package are not overwritten.
- All tester-facing APKs must be non-debuggable, signed with the same permanent
  preview certificate, and use an increasing `versionCode`.
- The CI artifact `skill-rpg-preview-signing-input` contains an aligned,
  **unsigned** APK and the Android SDK signing tool. It is not an installable APK.
- On the trusted signing machine, set `SKILL_RPG_PREVIEW_KEYSTORE` and
  `SKILL_RPG_PREVIEW_PASSWORD_FILE` to local restricted files. Sign and verify
  with the following command:

  ```bash
  bash scripts/sign-preview-apk.sh apksigner.jar Skill-RPG-preview-unsigned.apk Skill-RPG-preview.apk
  ```

- The script pins the public certificate fingerprint and rejects a different
  key. Preserve the private key and password securely outside Git and CI;
  losing them prevents ordinary in-place updates. Back them up securely with
  the project owner before moving the signing environment.
- Existing debug-test installations were signed using different ephemeral
  CI keys. Export progress from the old game and import into the preview
  channel if needed. The separate package can be installed alongside the old one.
- Google Play Protect may still recommend checking a sideloaded APK. A valid
  signing certificate does not exempt it from scanning. Do not disable
  Play Protect; use its scan flow or an official Google Play testing track.
