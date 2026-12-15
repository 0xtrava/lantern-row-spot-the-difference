// Lantern Row entrypoint (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ from this repository to
// the output directory (/output in the grader, $MAKEFUN_OUTPUT_DIR outside
// it) and writes dossier.json there with the kit's buildDossier, byte for
// byte as the scorer recomputes it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

for (const part of ["game", "screenshots"]) {
  const from = join(repoDir, part);
  if (!existsSync(from)) {
    console.error(`main.ts: ${part}/ is missing from the repository`);
    process.exit(1);
  }
  mkdirSync(join(outDir, part), { recursive: true });
  cpSync(from, join(outDir, part), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`main.ts: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${outDir}`);
