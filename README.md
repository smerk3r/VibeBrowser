# VibeBrowser

A desktop browser prototype for Windows built with Electron.

## Features
- Chromium-based browsing with tabs
- Address bar and Google search
- Bookmarks and browsing history
- Private tabs (separate non-persistent session partitions)
- Windows NSIS installer

## Development
Requires Node.js 22.

```bash
npm install
npm start
```

## Build Windows installer

```bash
npm run dist
```

The installer is written to `dist/VibeBrowser-Setup.exe`. GitHub Actions also builds it on pushes and manual runs.

## Notes
This is an initial desktop release. Downloads UI, settings, password management, sync, and additional privacy controls are planned for later iterations.
