import assert from 'node:assert/strict';
import { after, before, it } from 'node:test';
import { ACTIVITIES, SOLUTIONS } from './activities.mjs';
import {
  answerWith,
  click,
  goTo,
  pathOf,
  press,
  see,
  selectWords,
  settled,
  textOf,
  write,
} from './pages.mjs';
import { startWorld, until } from './world.mjs';

let world, teacher, page;
before(async () => {
  world = await startWorld();
  teacher = await world.person('teacher');
  page = await world.open('/home', teacher);
});
after(() => world?.stop());

const TEXT = '.ql-editor';

/** How each kind is made in the editor, once it has a title and a task. */
const FILL = {
  best_option: async () => {
    await click(page, TEXT);
    for (const [index, [before, options]] of [
      ['Ahir jo ', ['vaig anar', 'aniré']],
      [' al mercat. Avui ell ', ['són', 'és']],
    ].entries()) {
      await page.keyboard.type(before);
      await click(page, '#addQuestion button');
      const question = await until(
        'the new question',
        async () => (await page.$$('app-edit-question-best-option'))[index],
      );
      const fields = await question.$$('#optionForm-text');
      for (const [n, option] of options.entries()) await fields[n].type(option);
      const right = ACTIVITIES.best_option.right[index];
      const choices = await question.$$('#optionForm-correct');
      for (const [n, option] of options.entries()) {
        await choices[n].click();
        await press(page, option === right ? 'cert' : 'fals', '[role=listbox]');
        await until(
          'the list closes',
          async () => !(await page.$('mat-option')),
        );
      }
      await page.focus(TEXT);
      await page.keyboard.down('Control');
      await page.keyboard.press('End');
      await page.keyboard.up('Control');
    }
    await page.keyboard.type(' a casa.');
  },
  select_text: async () => {
    await click(page, TEXT);
    await page.keyboard.type(ACTIVITIES.select_text.body.text);
    for (const words of ACTIVITIES.select_text.right) {
      await selectWords(page, TEXT, words);
      await click(page, '#markFragment button');
    }
  },
  transform_aspect: async () => {
    const { questions } = ACTIVITIES.transform_aspect.body;
    for (const [index, question] of questions.entries()) {
      if (index) await press(page, 'Afegir una frase');
      await write(page, `#sentenceText-${index}`, question.providedText);
      await write(
        page,
        `#sentenceSolutions-${index}`,
        question.validSolutions.join('\n'),
      );
    }
  },
};

for (const [type, activity] of Object.entries(ACTIVITIES))
  it(
    `makes, plays and reviews one of ${type}`,
    { timeout: 60_000 },
    async () => {
      const { title, task } = activity.body;
      await goTo(page, `/activity/${type}/edit/new`);
      await write(page, '#commonForm-title', title);
      await write(page, '#commonForm-task', task);
      await FILL[type]();
      await click(page, '#saveActivity button');
      await until('it is saved', () =>
        /edit\/[0-9a-f]{24}$/.test(pathOf(page)),
      );
      const id = pathOf(page).split('/').pop();

      const visitor = await world.call('GET', `/activities/${id}`);
      assert.equal(visitor.status, 200);
      assert.doesNotMatch(visitor.text, SOLUTIONS);

      const play = async (answers) => {
        await goTo(page, `/activity/${type}/play/${id}`);
        await answerWith[type](page, answers);
        await press(page, 'Validar');
        await page.waitForSelector('app-activity-results');
        return textOf(page, 'app-activity-results');
      };
      const good = await play(activity.right);
      await page.waitForSelector('app-save-result');
      const bad = await play(activity.wrong);
      assert.notEqual(good, bad);
      await see(page, /./, '#reviewList');

      // What is kept is what the API has corrected.
      const kept = await until('both are kept', async () => {
        const all = await world.must('GET', '/results/me', { as: teacher });
        return all.types.find((t) => t.type === type && t.played === 2) && all;
      });
      const mine = kept.types.find((t) => t.type === type);
      assert.equal(mine.correct, 2, JSON.stringify(mine));
    },
  );

it('asks before losing what is not saved', async () => {
  await goTo(page, '/activity/transform_aspect/edit/new');
  await write(page, '#commonForm-title', 'Encara a mitges');
  await page.evaluate(() =>
    [...document.querySelectorAll('app-header a')]
      .find((e) => /Activitats/.test(e.textContent))
      .click(),
  );
  await press(page, 'Continuar editant', 'mat-dialog-container');
  assert.equal(pathOf(page), '/activity/transform_aspect/edit/new');
});

it('shows the public ones to everybody, and the others to nobody', async () => {
  const { path, body } = ACTIVITIES.best_option;
  await world.must('POST', `/activities/${path}`, {
    as: teacher,
    body: { ...body, title: 'Només per a la classe', visibility: 'classes' },
  });
  const visitor = await world.open('/home');
  await see(visitor, /Troba els animals/);
  assert.doesNotMatch(await textOf(visitor), /Només per a la classe/);
});

it('finds them, and puts a star', async () => {
  await goTo(page, '/home');
  await write(page, '#filterSearch', 'animals');
  await see(page, /animals/i, 'mark');
  await click(page, 'app-favourite button');
  await see(page, /Afegida a les teves preferides/, 'mat-snack-bar-container');
  await goTo(page, '/home?favourite=yes');
  await see(page, /^1 activitat/, 'app-list-tools [role=status]');
});

it('asks too in a game, in a class and in the profile', async () => {
  const { _id } = await world.must('POST', '/classes', {
    as: teacher,
    body: { name: 'Una classe' },
  });
  const settings = `/classes/${_id}/results?tab=settings`;
  for (const [path, field] of [
    ['/games/create', '#gameForm-title'],
    ['/user/profile', '#profileForm-alias'],
    [settings, '#className'],
  ]) {
    await goTo(page, path);
    await settled(page);
    await click(page, 'header a[href="/about"]');
    await until('nothing to lose', () => pathOf(page) === '/about');
    await goTo(page, path);
    await settled(page);
    await write(page, field, 'nou');
    await click(page, 'header a[href="/about"]');
    await press(page, 'Continuar editant', 'mat-dialog-container');
    assert.equal(pathOf(page), path);
  }
  // Another part of the class is not leaving it.
  await until(
    'it is closed',
    async () => !(await page.$('mat-dialog-container')),
  );
  await press(page, 'Alumnes', 'main');
  await press(page, 'Configuració', 'main');
  assert.match(await page.$eval('#className', (e) => e.value), /nou/);
  // Staying keeps the session, too.
  await press(page, 'Sortir', 'app-header');
  await press(page, 'Continuar editant', 'mat-dialog-container');
  await press(page, 'Desar', 'main');
  await see(page, /S'ha desat la configuració/, 'mat-snack-bar-container');
  await click(page, 'header a[href="/about"]');
  await until('it is saved', () => pathOf(page) === '/about');
});

it('does not edit the activity of somebody else', async () => {
  const other = await world.person('other');
  const { path, body } = ACTIVITIES.best_option;
  const { activity } = await world.must('POST', `/activities/${path}`, {
    as: other,
    body,
  });
  await goTo(page, `/activity/best_option/edit/${activity._id}`);
  await see(page, /no és teva i no la pots canviar/, '[role=alert]');
  assert.equal(await page.$('#saveActivity'), null);
  await press(page, 'Jugar-la', 'main');
  await until('it can be played', () =>
    pathOf(page).startsWith(`/activity/best_option/play/${activity._id}`),
  );
});

it('has no errors in the pages', () => assert.deepEqual(world.errors, []));
