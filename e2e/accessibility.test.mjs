import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after, before, it } from 'node:test';
import { ACTIVITIES } from './activities.mjs';
import { answerWith, goTo, pathOf, press, settled } from './pages.mjs';
import { startWorld } from './world.mjs';

const AXE = readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8',
);

let world, teacher, page, group;
const ids = {};
before(async () => {
  world = await startWorld();
  teacher = await world.person('teacher');
  for (const [type, { path, body }] of Object.entries(ACTIVITIES)) {
    const as = teacher;
    const made = await world.must('POST', `/activities/${path}`, { as, body });
    ids[type] = made.activity._id;
  }
  group = await world.must('POST', '/classes', {
    as: teacher,
    body: { name: '3r B' },
  });
  await world.must('PUT', `/classes/${group._id}/activities`, {
    as: teacher,
    body: {
      activities: Object.values(ids),
      gradable: [ids.best_option],
    },
  });
  page = await world.open('/home', teacher);
});
after(() => world?.stop());

async function check(target, name) {
  await settled(target);
  await target.evaluate(AXE);
  const found = await target.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'],
    });
    return violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`);
  });
  assert.deepEqual(found, [], name);
}

it('for a visitor', async () => {
  const visitor = await world.open('/home');
  for (const path of [
    '/about',
    '/about/mission',
    '/about/method',
    '/about/privacy',
    '/home',
    '/login',
    '/user/register',
    '/404',
  ]) {
    await goTo(visitor, path);
    await check(visitor, path);
  }
});

it('asks to log in, in the pages of an account', async () => {
  const visitor = await world.open('/home');
  for (const path of [
    '/activities/dashboard',
    '/games/dashboard',
    '/games/create',
    '/classes/teaching',
    '/progress',
    '/activity/best_option/edit/new',
  ]) {
    await goTo(visitor, path);
    await visitor.waitForSelector('app-login');
    assert.equal(
      pathOf(visitor),
      `/login?returnUrl=${encodeURIComponent(path)}`,
    );
  }
});

it('for who has an account', { timeout: 90_000 }, async () => {
  const types = Object.entries(ids);
  for (const path of [
    '/activities/dashboard',
    '/games/create',
    '/games/join',
    '/classes',
    '/classes/teaching',
    '/games/dashboard',
    `/classes/${group._id}/results`,
    '/progress',
    '/classes/teaching/results',
    '/user/profile',
    ...types.map(([type, id]) => `/activity/${type}/edit/${id}`),
    ...types.map(([type, id]) => `/activity/${type}/play/${id}`),
  ]) {
    await goTo(page, path);
    await check(page, path);
    assert.equal(pathOf(page).split('?')[0], path, 'it is still the same page');
  }
});

it('each part of a class', async () => {
  for (const tab of ['activities', 'games', 'results', 'report', 'settings']) {
    await goTo(page, `/classes/${group._id}/results?tab=${tab}`);
    await check(page, tab);
  }
});

it('a list with filters, as a table', async () => {
  await goTo(page, '/home');
  await press(page, 'Filtrar per triar opció');
  await press(page, 'Taula');
  await check(page, 'the table');
});

it('once it is corrected', async () => {
  for (const type of ['best_option', 'transform_aspect']) {
    await goTo(page, `/activity/${type}/play/${ids[type]}`);
    await answerWith[type](page, ACTIVITIES[type].wrong);
    await press(page, 'Validar');
    await page.waitForSelector('app-activity-results');
    await check(page, type);
  }
});

it('in a phone, with nothing out of the screen', async () => {
  await page.setViewport({ width: 390, height: 800 });
  const room = `/classes/${group._id}/results?tab=`;
  for (const path of [
    '/about/privacy',
    '/home',
    '/activities/dashboard',
    '/games/dashboard',
    '/games/create',
    '/classes/teaching',
    `${room}activities`,
    `${room}settings`,
    '/progress',
    '/user/profile',
    `/activity/best_option/edit/${ids.best_option}`,
  ]) {
    await goTo(page, path);
    await settled(page);
    const { width, tab } = await page.evaluate(() => {
      const active = document.querySelector('app-tabs [aria-current]');
      const box = active?.getBoundingClientRect();
      return {
        width: document.documentElement.scrollWidth,
        tab: !box || (box.left >= 0 && box.right <= innerWidth),
      };
    });
    assert.ok(width <= 390, `${path} takes ${width}`);
    assert.ok(tab, `${path} shows its tab`);
  }
});
