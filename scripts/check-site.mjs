/**
 * Checks that the site has all the files it asks for.
 *
 *   node scripts/check-site.mjs dist/textoo
 *   node scripts/check-site.mjs dist/textoo https://textoo-fcd1f.web.app
 *
 * With an address, it checks that what is published there is this same build.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, url] = process.argv.slice(2);
const problems = [];

const built = readdirSync(dir).filter((name) => /\.(js|css)$/.test(name));
const texts = ['index.html', 'manifest.webmanifest', ...built]
  .map((name) => readFileSync(join(dir, name), 'utf8'))
  .join('\n');
const images = new Set(texts.match(/assets\/[\w/.-]+\.\w+/g));
if (!images.size) problems.push('No images were found: is this the site?');

for (const image of images) {
  if (!existsSync(join(dir, image))) problems.push(`Missing: ${image}`);
}

if (url) {
  const get = (path) =>
    fetch(`${url}/${path}`, { signal: AbortSignal.timeout(20_000) });
  // The query avoids an old copy of the page.
  const page = await (await get(`?check=${Date.now()}`)).text();
  if (page !== readFileSync(join(dir, 'index.html'), 'utf8')) {
    problems.push('The published page is not the one of this build');
  }
  for (const path of [...built, ...images]) {
    const { status } = await get(path);
    if (status !== 200) problems.push(`${status}: ${path}`);
  }
  const { status } = await get('chunk-missing.js');
  if (status !== 404) problems.push(`A missing file answers ${status}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${built.length} files and ${images.size} images are fine`);
