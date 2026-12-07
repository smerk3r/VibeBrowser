# VibeBrowser

Glass-style desktop browser for Windows, built with Electron.

## Current status

Early development build. Includes a desktop shell, tabs, address/search bar (Google search), navigation controls, a Vibe Home start page, theme toggle, profile label and locally stored bookmarks/settings.

## Requirements

- Windows 10/11 (or macOS/Linux for development)
- Node.js 20+
- npm

## Run from source

```bash
npm install
npm start
```

## Build Windows installer

```bash
npm run dist
```

The installer output is written to `release/`. The icon at `assets/icon.ico` is optional; add your own Windows icon before building if you want branded installer artwork.

## Privacy and limitations

Settings and bookmarks are currently stored locally in the app's web storage. This first version does not provide cloud sync, real email hosting, or a VibeMail mailbox. Addresses at `@vibe.ru` require control of that domain, DNS mail records, and a mail hosting service. Do not enter sensitive credentials into this early build.

Websites may block embedding in browser views; some sign-in, DRM, payment, and security-sensitive pages may not work in embedded views. This is an early prototype, not yet a production-ready browser.


## Alpha builds

The Windows Alpha build is produced from the `alpha` branch. It uses a custom red/black app icon and includes viewport sizing fixes for embedded website views. The stable `main` branch remains on 0.2.0.
