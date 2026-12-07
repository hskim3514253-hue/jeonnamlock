// Prepares cloudflare/public for `wrangler deploy`: only the files visitors may fetch are copied,
// so nothing else in dist/ (old product photos, server bundles) is published.
import { generateCatalog, products } from './catalog.mjs';
import { publicFiles } from './public-files.mjs';
import { cp, mkdir, rm, stat } from 'node:fs/promises';

await generateCatalog();
const target = new URL('../cloudflare/public/', import.meta.url);
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
let bytes = 0;
const files = publicFiles(products);
for (const name of files) {
  if (!/^[a-z0-9][a-z0-9.-]*(\/[a-z0-9][a-z0-9.-]*){0,2}$/i.test(name) || name.includes('..')) throw new Error(`Unexpected public file name: ${name}`);
  const source = new URL(`../dist/${name}`, import.meta.url);
  if (name.includes('/')) await mkdir(new URL(name.slice(0, name.lastIndexOf('/') + 1), target), { recursive: true });
  await cp(source, new URL(name, target));
  bytes += (await stat(source)).size;
}
console.log(`Cloudflare assets ready: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB.`);
