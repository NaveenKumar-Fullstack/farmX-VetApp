# FarmX Vet Panel

The web panel for vets, built from the client's desktop handout (27 December 2026).

```bash
npm install
npm run dev      # builds and opens on http://localhost:5177
npm test         # needs Chrome; 26 screens, light and dark, readers, PDF, backup
npm run build    # makes dist/, used by Vercel
```

- `front/` is the client's `2_Front_end` folder, unchanged. For a new version, replace the folder and build again.
- `build.mjs` makes `dist/` from it and adds a service worker, `noindex` a safety switch for pdf.js and a fix for the light/dark button.
- `auth/` is sign-in for the panel and the app. The PIN and fingerprint lock is in the app only. The OTP is a demo: replace `SERVER` at the top of `auth.js`.
- `../vetApp` makes the Android app from the same `front/`.

**There is no server yet.** Records stay in one browser. Signing, sign-in, chat, payments and orders are demonstrations,
and example passwords are in the page source. Read "Read this before real use" in the handout before a public release.

The React panel used before is in `../_backups/vetPanel-react-before-handout-2026-12-28` and in git.
