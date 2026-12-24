// The vet tools are written once, in the vet app. This copies the shared part here.
// Edit src/vetcore and src/vetviews in FarmXVet, then run `npm run sync`.
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const from = fileURLToPath(new URL('../../FarmXVet/src/', import.meta.url));
const to = fileURLToPath(new URL('../src/', import.meta.url));
for (const dir of ['vetcore', 'vetviews']) {
  rmSync(to + dir, { recursive: true, force: true });
  cpSync(from + dir, to + dir, { recursive: true });
}
cpSync(from + 'vetkit/colors.ts', to + 'vetkit/colors.ts');
