# FarmX Vet Panel

Desktop web panel for vets: case report, vaccination and feed lab. React 19, Vite 6, plain CSS.

**It runs on sample data.** There is no sign-in and nothing is sent to a farmer or a lab. Drafts are kept
in the browser. The missing APIs are listed in `../FarmXVet/API_HANDOFF.md`.

```bash
npm install
npm run dev        # http://localhost:5177
npm run typecheck && npm run lint && npm test && npm run build
npm run sync       # copy the shared code from ../FarmXVet
```

- `src/vetcore`, `src/vetviews`: copies from FarmXVet. Change them there, then run `npm run sync`.
- `src/vetkit`: the web version of the parts that the shared views are made of.
- `src/app`, `src/pages`: frame, menu and pages of the panel.
