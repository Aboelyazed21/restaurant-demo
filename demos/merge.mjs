// Merge the extra food rows into the restaurant list at build time.
// Run before gen.mjs: node demos/merge.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const target = path.join(ROOT, 'demos', 'restaurants.json');
const base = JSON.parse(fs.readFileSync(target, 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'demos', 'food.json'), 'utf8'));
// A row whose slug already exists updates that row (new facts like a real phone
// number or a more specific area); a new slug is appended.
const at = new Map(base.map((r, i) => [r.slug, i]));
let updated = 0;
const add = [];
for (const row of extra) {
  const i = at.get(row.slug);
  if (i === undefined) add.push(row);
  else { base[i] = { ...base[i], ...row }; updated++; }
}
fs.writeFileSync(target, JSON.stringify([...base, ...add], null, 1), 'utf8');
console.log(`merged ${add.length} new + ${updated} updated food rows -> ${base.length + add.length} restaurants`);
