import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ACTIVITIES, SOLUTIONS } from './activities.mjs';
import { answerWith, press, see, textOf, write } from './pages.mjs';
import { startWorld, until } from './world.mjs';

let world;
before(async () => (world = await startWorld()));
after(() => world?.stop());

const TITLES = {
  best_option: 'Partida de triar',
  select_text: 'Partida de seleccionar',
  transform_aspect: 'Partida de transformar',
};

// Each one with its own people, so they can be played at once.
describe('a whole group game', { concurrency: true }, () => {
  for (const [type, activity] of Object.entries(ACTIVITIES))
    it(`of ${type}, with three players`, { timeout: 110_000 }, async () => {
      const { call, must, open, person } = world;
      const short = type.slice(0, 4).replace('_', '');
      const [teacher, student, friend, outsider] = await Promise.all(
        ['teacher', 'student', 'friend', 'outsider'].map((n) =>
          person(`${n}-${short}`),
        ),
      );
      const group = await must('POST', '/classes', {
        as: teacher,
        body: { name: '3r B' },
      });
      await must('POST', '/classes/join', {
        as: student,
        body: { code: group.code },
      });
      const made = await must('POST', `/activities/${activity.path}`, {
        as: teacher,
        body: { ...activity.body, visibility: 'classes' },
      });
      const id = made.activity._id;
      const start = Date.now() + 12_000;
      const seconds = 25;
      await must('POST', '/games', {
        as: teacher,
        body: {
          title: TITLES[type],
          activityId: id,
          start: new Date(start).toISOString(),
          maxTime: seconds,
          classId: group._id,
        },
      });
      const { games } = await open(`/classes/${group._id}`, student).then(
        async (page) => {
          await see(page, new RegExp(TITLES[type]));
          const link = await page.$eval(
            'app-class-games a[href^="/games/join/"]',
            (e) => e.getAttribute('href'),
          );
          await page.browserContext().close();
          return { games: link };
        },
      );
      const code = games.split('/').pop();
      assert.match(code, /^[A-Z2-9]{6}$/);

      // They wait together: with the code, with the link and who made it.
      const [one, two, three] = await Promise.all([
        open(`/games/play/${code}`, teacher),
        open(`/games/play/${code}`, student),
        open('/games/join', friend),
      ]);
      await write(three, '#joinGroupForm-accessCode', ` ${code.toLowerCase()}`);
      await press(three, 'Jugar', 'form');
      await Promise.all([one, two, three].map((p) => see(p, /començarà en/)));
      assert.ok(Date.now() < start, 'all were there before the start');
      const send = (as, body = { seconds: 1 }) =>
        call('POST', `/games/${code}/answer`, { as, body });
      assert.equal((await send(student)).status, 409, 'before the start');

      // While it is on, nobody can see the solutions.
      await Promise.all(
        [one, two, three].map((p) => p.waitForSelector('#showResults')),
      );
      const seen = await call('GET', `/activities/${id}`, { as: student });
      assert.equal(seen.status, 200);
      assert.doesNotMatch(seen.text, SOLUTIONS);
      const solutions = (as) =>
        call('GET', `/activities/${id}/solutions`, { as });
      assert.equal((await solutions(student)).status, 409);
      assert.equal(
        (await call('GET', `/activities/${id}`, { as: outsider })).status,
        404,
        'who does not play can not open it',
      );
      assert.equal((await send(outsider)).status, 403);

      // One does it well, another badly, and the last one runs out of time.
      const play = answerWith[type];
      await Promise.all([
        play(one, activity.right),
        play(two, activity.wrong),
        play(three, activity.right),
      ]);
      await Promise.all([press(one, 'Validar'), press(two, 'Validar')]);
      await Promise.all([one, two].map((p) => see(p, /Resposta enviada/)));
      const again = await send(student);
      assert.equal(again.json.repeated, true, 'the first answer counts');
      await two.reload();
      await see(two, /Ja has respost/);

      // The results come by themselves, and the API counts the points.
      await until(
        'the time is over',
        () => Date.now() > start + seconds * 1000,
        60_000,
      );
      await until(
        'the results are there',
        async () => (await one.$('app-group-results ol')) !== null,
        25_000,
      );
      const board = await textOf(one, 'app-group-results ol');
      assert.match(board, new RegExp(`${teacher.alias} 10 punts`));
      assert.match(board, new RegExp(`${friend.alias} 10 punts`));
      assert.match(board, new RegExp(`3\\. ${student.alias} 0 punts`));
      await see(two, /Classificació/);
      await see(three, /Classificació/);
      assert.equal((await send(friend)).status, 409, 'after the end');
      assert.equal((await solutions(student)).status, 200);
      const progress = await must('GET', '/results/me', { as: teacher });
      assert.equal(progress.totals.played, 1);
    });
});

it('has no errors in the pages', () => assert.deepEqual(world.errors, []));
