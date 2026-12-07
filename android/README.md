# VibeBrowser GX — Android

Android build of VibeBrowser GX. This project lives in the same `VibeBrowser` repository.

## Build APK
1. Open the `android` folder in Android Studio, or run `gradle :app:assembleDebug`.
2. The APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`.

A GitHub Actions workflow builds the debug APK on pushes affecting `android/` and can also be started manually from the Actions tab. Download the generated APK from the workflow run's **Artifacts** section.

## Current Android build
- Native Android app shell with a dark purple VibeBrowser GX interface
- WebView-based browsing with JavaScript, DOM storage and Safe Browsing
- Google search fallback in the address bar
- Back, forward, home and reload controls
- Home shortcuts for YouTube, Discord and GitHub
- Share current page and basic tab counter

## Status
This is an early Android build. Multi-tab session management, bookmarks, downloads manager, full settings, sync and production hardening are still planned. Do not treat the tab counter as full independent tab management yet.
