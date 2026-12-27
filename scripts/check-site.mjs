/**
 * Checks that the site has all the files it asks for.
 *
 *   node scripts/check-site.mjs dist/textoo
 *   node scripts/check-site.mjs dist/textoo https://textoo-fcd1f.web.app
 *
 * With an address, it checks that what is published there is this same build.
 * A new version can take a while to be seen, so it tries for two minutes.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const PATIENCE = 120_000;
const PAUSE = 5_000;

const [dir, url] = process.argv.slice(2);
const problems = [];

const built = readdirSync(dir).filter((name) => /\.(js|css)$/.test(name));
const texts = ['index.html', 'manifest.webmanifest', ...built]
  .map((name) => readFileSync(join(dir, name), 'utf8'))
  .join('\n');
const images = new Set(texts.match(/assets\/[\w/.-]+\.\w+/g));
if (!images.size) problems.push('No images were found: is this the site?');

// The address of the API of a computer: it is not the build to publish.
if (texts.includes('http://localhost:3000')) {
  problems.push('The site asks for an API in localhost');
}

// The port of the emulator: its address is also in the code of Firebase.
if (/\b8085\b/.test(texts)) {
  problems.push('The site asks for a Firestore in this computer');
}

// The browsers would not run it: the policy of firebase.json only accepts files.
const page = readFileSync(join(dir, 'index.html'), 'utf8');
if (/<script(?![^>]*\ssrc=)|\son\w+=/.test(page)) {
  problems.push('The page has a script inside');
}

for (const image of images) {
  if (!existsSync(join(dir, image))) problems.push(`Missing: ${image}`);
}

async function problemsPublished() {
  const found = [];
  const get = (path) =>
    fetch(`${url}/${path}`, { signal: AbortSignal.timeout(20_000) });
  // The query avoids an old copy of the page.
  const page = await (await get(`?check=${Date.now()}`)).text();
  if (page !== readFileSync(join(dir, 'index.html'), 'utf8')) {
    // Its files are not asked for: they would not be there either.
    return ['The published page is not the one of this build'];
  }
  for (const path of [...built, ...images]) {
    const { status } = await get(path);
    if (status !== 200) found.push(`${status}: ${path}`);
  }
  const policy = (await get('')).headers.get('content-security-policy');
  if (!policy?.includes("script-src 'self';")) {
    found.push('The page comes without its policy');
  }
  // A browser that kept an old page would ask for files that are not there.
  for (const path of ['', 'index.html', 'home', 'activities/dashboard']) {
    const kept = (await get(path)).headers.get('cache-control');
    if (kept !== 'no-cache') found.push(`/${path} can be an old copy: ${kept}`);
  }
  const { status } = await get('chunk-missing.js');
  if (status !== 404) found.push(`A missing file answers ${status}`);
  return found;
}

// What is missing in the build will not appear by waiting.
if (url && !problems.length) {
  const end = Date.now() + PATIENCE;
  let found;
  for (;;) {
    found = await problemsPublished().catch((error) => [
      `The site does not answer: ${error.message}`,
    ]);
    if (!found.length || Date.now() + PAUSE > end) break;
    console.log(`Not yet: ${found[0]}`);
    await wait(PAUSE);
  }
  problems.push(...found);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${built.length} files and ${images.size} images are fine`);
