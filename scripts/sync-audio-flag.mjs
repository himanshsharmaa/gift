import fs from 'node:fs';
import path from 'node:path';

const audioExists = fs.existsSync(
  path.resolve(process.cwd(), 'public/audio/romantic-cinematic.mp3')
);

const content = `// Auto-synced by scripts/sync-audio-flag.mjs based on public/audio/romantic-cinematic.mp3
export const HAS_ROMANTIC_AUDIO = ${audioExists};
`;

const targetPath = path.resolve(process.cwd(), 'src/data/audioFlag.ts');
const prev = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf-8') : '';
if (prev !== content) {
  fs.writeFileSync(targetPath, content, 'utf-8');
}
