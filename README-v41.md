# Proverb Adventure v0.41 — stale content fix

The screenshots show 34 Myanmar / 98 English / 132 Both: an older code bundle. This source contains 180 Myanmar / 255 English / 435 Both. Content v0.41 is displayed on Home to identify the loaded version.

## Install
Copy `src/App.tsx`, `src/levelData.ts`, and `public/sw.js` to the same paths in the existing project. Do not copy `dist` from an old ZIP.

Run `npm run lint`, `npm run test:content`, `npm run build` on the Mac, then deploy the new `dist` using your existing hosting workflow. `npm run dev` runs the source locally; deploying requires publishing `dist`.

After deployment, the home screen should display `Content v0.41` and counts 180/255/435. If the counts remain 34/98/132, you are still viewing an old build or old domain. Refresh once, or clear site data for that domain. Saved progress may be deleted if clearing site data, so prefer refresh first.

## Validation
ESLint passed; content tests passed (180/255/435); TypeScript passed; Vite build could not run in the Linux test environment because the Rolldown native binding is missing. Run build on Mac.

No new proverb entries added. This fixes integration/version visibility and improves offline cache refresh behavior. Content authenticity and device/PWA production QA remain pending.
