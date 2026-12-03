# Proverb Adventure v0.47 — Firebase Hosting Deployment

The project is a static React/Vite SPA. Firebase Hosting requires no Firebase database or paid plan for a basic site within free limits.

## First deployment on your Mac

1. Back up your current project and apply the v0.47 patch at the project root.
2. Run `npm install` (if necessary), `npm run lint`, `npm run test:all`, and `npm run build`.
3. Install the CLI if needed: `npm install -g firebase-tools`.
4. Run `firebase login`.
5. Create a **new** Firebase project in the Firebase Console, or select your existing intended project. Do not select a project hosting an unrelated app.
6. Run `firebase use --add` and choose that project (creates a local `.firebaserc`).
7. Run `firebase deploy --only hosting`.
8. Open the Hosting URL printed by Firebase and test a fresh visit, refresh, gameplay, and offline re-open.

## Subsequent deployments

`npm run lint && npm run test:all && npm run build && firebase deploy --only hosting`

## Domain

To use a subdomain like `proverb.mmusa.org`, open Firebase Console > Hosting > Add custom domain and follow the DNS instructions displayed **for that project**. Do not remove or replace existing DNS records for `mmusa.org` or other apps. Allow certificate provisioning to finish.

## Offline note

The build script generates a precache list for the current hashed JS/CSS, characters, and picture clues inside `dist/sw.js`. The first visit must be online; then check offline by loading the deployed app, waiting for service worker activation, closing the tab, disabling the network, and reopening. Browser/device verification is still required.

## Security and scope

Do not upload `.env` secrets or service-account keys. `firebase.json` publishes only `dist/`. The project has no Firebase SDK dependency and does not need Firestore/Storage rules.
