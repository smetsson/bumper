# Bumper

A 13-week squat, bench and deadlift plan as an installable web app. Plain HTML, CSS and JavaScript: no build step.

- `logic.js` training rules, `store.js` saving, `views.js` drawing, `app.js` state and actions, `sw.js` offline support.
- Host the folder on any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages).
- Change `VERSION` in `sw.js` with every release, or phones keep the old files.
- Training data stays in the browser of the phone. Nothing personal is in these files.

## iPhone app

`ios/` holds a small iPhone app around this same web app. It plays the sounds, so they also work when the phone is locked, and keeps a copy of the data in iCloud.

1. Open `ios/Bumper.xcodeproj` in Xcode 16 or newer.
2. Open Signing & Capabilities and choose your team for both targets: Bumper and BumperLive (the lock screen card).
3. Connect your iPhone, select it at the top and press Run.

The web files are copied in at every build. To update the app: pull, then press Run again. Don't delete the app from the phone first, because that also deletes its data.
