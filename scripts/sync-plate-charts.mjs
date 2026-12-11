// Copies Plate Charts data (github.com/PandaTea23/plate-charts) into public/plate,
// where the Plate Charts pages of this site read it.
//   PLATE_CHARTS_DIR=/path/to/plate-charts node scripts/sync-plate-charts.mjs
// Run `npm run data` in the plate-charts repo first so its public/data is fresh.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.resolve(process.env.PLATE_CHARTS_DIR || path.join(root, '../plate-charts'));
const data = path.join(src, 'public/data');
const flags = path.join(src, 'node_modules/flag-icons/flags/1x1');
for (const p of [data, flags]) {
  if (!fs.existsSync(p)) { console.error(`Missing ${p} (set PLATE_CHARTS_DIR, run npm install and npm run data there)`); process.exit(1); }
}

const out = path.join(root, 'public/plate');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'c'), { recursive: true });
fs.mkdirSync(path.join(out, 'flags'), { recursive: true });

const summary = JSON.parse(fs.readFileSync(path.join(data, 'summary.json'), 'utf8'));
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary));
for (const c of summary.countries) {
  fs.copyFileSync(path.join(data, 'c', `${c.iso3}.json`), path.join(out, 'c', `${c.iso3}.json`));
  const flag = path.join(flags, `${c.iso2.toLowerCase()}.svg`);
  if (fs.existsSync(flag)) fs.copyFileSync(flag, path.join(out, 'flags', `${c.iso2.toLowerCase()}.svg`));
  else console.warn('no flag for', c.iso3);
}
console.log(`Copied ${summary.countries.length} countries, ${summary.totals.dishes} dishes into public/plate`);
