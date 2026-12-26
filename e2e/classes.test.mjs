import assert from 'node:assert/strict';
import { after, before, it } from 'node:test';
import { ACTIVITIES } from './activities.mjs';
import {
  answerWith,
  goTo,
  pathOf,
  press,
  see,
  textOf,
  write,
} from './pages.mjs';
import { startWorld, until } from './world.mjs';

let world, teacher, student, page, code, id;
before(async () => {
  world = await startWorld();
  [teacher, student] = await Promise.all(
    ['teacher', 'student'].map(world.person),
  );
  const { path, body } = ACTIVITIES.transform_aspect;
  await world.must('POST', `/activities/${path}`, {
    as: teacher,
    body: { ...body, visibility: 'classes' },
  });
  page = await world.open('/classes', teacher);
});
after(() => world?.stop());

it('a teacher makes a class and chooses its activities', async () => {
  await write(page, '#className', '3r B');
  await press(page, 'Crear');
  await until('the class opens', () => /[0-9a-f]{24}/.test(pathOf(page)));
  id = pathOf(page).split('/')[2];
  code = (await textOf(page, '#classCode')).trim();
  await press(page, 'Triar activitats');
  const choice = 'app-class-activities input[type=checkbox]';
  await (await page.waitForSelector(choice)).click();
  await press(page, 'Desar', 'app-class-activities');
  await see(page, /Canvia les frases/, 'section[aria-labelledby=activities]');
});

it('a student logs in from the link, comes in and plays', async () => {
  const other = await world.open(`/classes?code=${code}`);
  await write(other, 'input[type=email]', student.email);
  await write(other, 'input[type=password]', student.password);
  await other.click('button[type=submit]');
  await until('the code is written', async () => {
    const value = await other.$eval('#classCode', (e) => e.value);
    return value === code;
  });
  await press(other, 'Entrar');
  await see(other, /3r B/, 'app-attended-class');
  await press(other, 'Fer Canvia les frases');
  const { right, wrong } = ACTIVITIES.transform_aspect;
  await answerWith.transform_aspect(other, [right[0], wrong[1]]);
  await press(other, 'Validar');
  await other.waitForSelector('app-activity-results');
  await until('it is kept', async () => {
    const mine = await world.must('GET', '/results/me', { as: student });
    return mine.totals.played === 1;
  });

  await goTo(other, `/classes/${id}/results`);
  await other.waitForSelector('[role=alert]');
  assert.doesNotMatch(await textOf(other), /Alumnes/, 'only for the teacher');
});

it('the teacher sees how it went', async () => {
  await goTo(page, `/classes/${id}/results`);
  await see(page, /student/, 'section[aria-labelledby=students]');
  await see(page, /50\s?%/, 'section[aria-labelledby=students]');
});

it('has no errors in the pages', () => assert.deepEqual(world.errors, []));
