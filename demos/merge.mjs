// Merge the extra food rows into the restaurant list at build time.
// Run before gen.mjs: node demos/merge.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const target = path.join(ROOT, 'demos', 'restaurants.json');
const base = JSON.parse(fs.readFileSync(target, 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'demos', 'food.json'), 'utf8'));
const have = new Set(base.map((r) => r.slug));
const add = extra.filter((r) => !have.has(r.slug));
fs.writeFileSync(target, JSON.stringify([...base, ...add], null, 1), 'utf8');
console.log(`merged ${add.length} food rows -> ${base.length + add.length} restaurants`);
