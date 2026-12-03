CLIMANOW — PWA UPGRADE PACKAGE

This package preserves the existing ClimaNow website and adds:
- Installable Progressive Web App support (Android and supported desktop browsers)
- A delayed install invitation (about 20 seconds) and a persistent Install ClimaNow button
- iPhone/iPad Add to Home Screen guidance
- Basic offline shell caching
- A weather companion panel with male/female selection and skin-tone preferences
- Companion clothing/props that respond to the current weather code

HOW TO USE
1. Keep a backup of your current ClimaNow project folder.
2. Extract this ZIP.
3. Copy all files and folders from the extracted package into your existing project folder, allowing replacement when prompted.
4. Open the project in VS Code and check that manifest.webmanifest, service-worker.js, pwa.js, pwa.css and the icons folder are present.
5. Upload/commit the updated project files to the root of your GitHub Pages repository.
6. Visit the live HTTPS website and refresh. The install prompt may take about 20 seconds to appear.

NOTES
- The install prompt is controlled by the browser. Some browsers show their own install UI or may not support installation.
- On iPhone/iPad, use Safari Share > Add to Home Screen.
- The companion is an initial illustrated prototype, not yet a native Android/iOS/Windows home-screen widget. Native widgets and persistent notifications require separate platform apps.
- Weather data continues to come from the existing Open-Meteo integration.
