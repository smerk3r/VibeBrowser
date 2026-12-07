# VibeBrowser for Android

Early Android starter for VibeBrowser.

## Current features
- Android WebView browser shell
- Google search as the default search engine
- Address bar with URL detection and search fallback
- Back, forward, and reload controls
- Vibe purple/pink app icon

## Build
Open the `android` folder in Android Studio, or run:

```bash
gradle :app:assembleDebug
```

The debug APK is generated at `app/build/outputs/apk/debug/app-debug.apk`.

## Important status
This is an initial browser shell, not a finished production browser. Tab management, bookmarks, downloads UI, profiles, sync, and a working VibeMail service are not implemented yet. Real `@vibe.ru` mail requires ownership of the domain, DNS/MX records, a mail provider/server, and a secure backend. Never treat a visual mail screen as a real mailbox until that infrastructure is deployed and tested.
