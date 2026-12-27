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
  page = await world.open('/classes/teaching', teacher);
});
after(() => world?.stop());

it('a teacher makes a class and chooses its activities', async () => {
  await write(page, '#className', '3r B');
  await press(page, 'Crear');
  await until('the class opens', () => /[0-9a-f]{24}/.test(pathOf(page)));
  id = pathOf(page).split('/')[2];
  code = (await textOf(page, '#classCode')).trim();
  await press(page, 'Activitats', 'app-tabs');
  await press(page, 'Triar activitats');
  const choice = 'app-class-activities input[type=checkbox]';
  await (await page.waitForSelector(choice)).click();
  await press(page, 'Desar', 'app-class-activities');
  await see(page, /Canvia les frases/, 'section[aria-labelledby=activities]');
  const box = await page.waitForSelector('[aria-label^="Puntuable: "]');
  await box.click();
  await see(page, /ja compta per a la nota/, 'mat-snack-bar-container');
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
  await press(other, 'Tornar a la classe');
  await see(other, /Has fet 1 de 1 activitat/, 'app-attended-class');

  await goTo(other, `/classes/${id}/results`);
  await other.waitForSelector('[role=alert]');
  assert.doesNotMatch(await textOf(other), /Alumnes/, 'only for the teacher');
});

it('somebody without an account comes in from the link too', async () => {
  const other = await world.open(`/classes?code=${code}`);
  await write(other, 'input[type=email]', 'newcomer@example.test');
  await press(other, 'Crear un compte');
  await write(other, '#registerForm-alias', 'newcomer');
  const email = await other.$eval('#registerForm-email', (e) => e.value);
  assert.equal(email, 'newcomer@example.test', 'it is not asked for again');
  assert.doesNotMatch(other.url(), /newcomer/);
  await write(other, '#registerForm-password', student.password);
  await write(other, '#registerForm-confirmation', student.password);
  await press(other, 'Crear el compte');
  await until('the code is written', async () => {
    const value = await other.$eval('#classCode', (e) => e.value);
    return value === code;
  });
  await press(other, 'Entrar');
  await see(other, /3r B/, 'app-attended-class');

  // Both wait for the game where the teacher has invited the class.
  const made = await world.must('GET', '/activities/byUser/' + teacher.id, {
    as: teacher,
  });
  const start = Date.now() + 14_000;
  await world.must('POST', '/games', {
    as: teacher,
    body: {
      title: 'Tots alhora',
      activityId: made[0]._id,
      start: new Date(start).toISOString(),
      maxTime: 60,
      classId: id,
    },
  });
  const friend = await world.open('/games/join', student);
  await goTo(other, '/games/join');
  await see(other, /Tots alhora.*Comença en/, 'app-pending-games');
  await see(other, /1 de 1 company connectat .*student/, 'app-pending-games');
  await see(friend, /1 de 1 company connectat .*newcomer/, 'app-pending-games');
  assert.ok(Date.now() < start, 'before the start');
  for (const page of [other, friend]) {
    await until('the game opens', () => /games\/play/.test(pathOf(page)));
    await page.waitForSelector('#sentence-0');
    await see(page, /Jugadors connectats.*newcomer/);
  }
});

it('the teacher sees how it went', async () => {
  await goTo(page, `/classes/${id}/results`);
  await see(page, /student/, 'section[aria-labelledby=students]');
  await see(page, /50\s?%/, 'section[aria-labelledby=students]');
});

it('the teacher keeps the marks', async () => {
  await goTo(page, `/classes/${id}/results?tab=report`);
  await see(page, /Canvia les frases Activitat/, '[aria-labelledby=counted]');
  await see(page, /newcomer .* 0 \/ 1 0/, '[aria-labelledby=counted]');
  await see(page, /Tots alhora Partida/, '[aria-labelledby=uncounted]');
  await press(page, 'Descarregar el full de càlcul');
  await see(page, /S'ha descarregat «informe-3r-B/, 'mat-snack-bar-container');
});

it('has no errors in the pages', () => assert.deepEqual(world.errors, []));
