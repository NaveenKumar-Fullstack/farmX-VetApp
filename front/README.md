# FarmX Vet front end

    node build.mjs      # Node 18 or newer, no packages

Writes `dist/web` (full tool), `dist/phone` (phone app) and `dist/desktop` (page of the desktop app). Serve either folder over http://localhost or https.

- `js/` parts of the tool. Files in one folder are joined in name order and share one scope.
- `css/feed.css`, `css/clinic.css` styles of the two tools. `css/phone.css` the phone app. `css/desktop.css` the desktop app.
- `html/` page template and service worker template.
- `desktop/lib` libraries kept inside the desktop app, with their licences.
- `public/` pictures, folder art, font, icons, manifest. Copied as they are.

Start with `../1_Handout/FarmX_Vet_Desktop_Handout.pdf`.
