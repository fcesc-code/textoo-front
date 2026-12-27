/** What a person does in a page. */
import { until, WEB } from './world.mjs';

export const textOf = (page, selector = 'body') =>
  page.$eval(selector, (e) => e.innerText.replace(/\s+/g, ' ').trim());

export const see = (page, pattern, selector) =>
  until(`${pattern} in ${selector ?? 'the page'}`, async () =>
    pattern.test(await textOf(page, selector)),
  ).catch(async (error) => {
    const now = await textOf(page).catch(() => '');
    throw new Error(`${error.message}. There is: ${now.slice(0, 600)}`);
  });

/** Waits until the page has something, and has stopped changing. */
export async function settled(page) {
  let before = '';
  let same = 0;
  await until('the page stops changing', async () => {
    const now = await page.$eval('app-root', (e) => e.innerHTML);
    const loading =
      /Carregant|Estan arribant/.test(await textOf(page)) ||
      (await page.$('mat-spinner')) !== null;
    same = now === before && !loading ? same + 1 : 0;
    before = now;
    return same >= 4;
  });
}

export const pathOf = (page) => page.url().replace(WEB, '');

export const goTo = (page, path) => page.goto(WEB + path);

/** With the real mouse, once it is there. */
export async function click(page, selector) {
  const element = await page.waitForSelector(selector);
  await element.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await element.click();
}

/** A button, a link or an option, by the name that it has for everybody. */
export async function press(page, name, within = 'body') {
  const found = await until(`a button "${name}"`, async () => {
    const handle = await page.evaluateHandle(
      (wanted, within) =>
        [
          ...document.querySelectorAll(`${within} :is(button, a, mat-option)`),
        ].find((e) => {
          // The icons are words that nobody reads.
          const read = e.cloneNode(true);
          read
            .querySelectorAll('[aria-hidden=true]')
            .forEach((i) => i.remove());
          const text = read.textContent.replace(/\s+/g, ' ');
          const label = e.getAttribute('aria-label') ?? text;
          return (
            label.trim().toLowerCase() === wanted.toLowerCase() &&
            !e.disabled &&
            e.getClientRects().length > 0
          );
        }),
      name,
      within,
    );
    return handle.asElement();
  });
  await found.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await found.click();
}

export async function write(page, selector, text) {
  const element = await page.waitForSelector(selector);
  await element.type(text);
}

/** Selects some words of a text with the mouse. */
export async function selectWords(page, selector, words) {
  await page.waitForSelector(selector);
  const [from, to] = await until(`"${words}" in ${selector}`, () =>
    page.evaluate(
      (selector, words) => {
        const root = document.querySelector(selector);
        root.scrollIntoView({ block: 'center' });
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const at = node.data.indexOf(words);
          if (at < 0) continue;
          const box = (start) => {
            const range = document.createRange();
            range.setStart(node, start);
            range.setEnd(node, start + 1);
            return range.getBoundingClientRect();
          };
          const first = box(at);
          const last = box(at + words.length - 1);
          return [
            [first.left + 0.5, first.top + first.height / 2],
            [last.right - 0.5, last.top + last.height / 2],
          ];
        }
        return null;
      },
      selector,
      words,
    ),
  );
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 4 });
  await page.mouse.up();
}

/** Answers each kind of activity as a person does. */
export const answerWith = {
  best_option: async (page, answers) => {
    await page.waitForSelector('#activityMainText select');
    const selects = await page.$$('#activityMainText select');
    for (const [index, answer] of answers.entries()) {
      const value = await selects[index].evaluate(
        (e, text) => [...e.options].find((o) => o.text === text).value,
        answer,
      );
      await selects[index].select(value);
    }
  },
  select_text: async (page, answers) => {
    // One after the other, without waiting for them to be marked.
    for (const answer of answers)
      await selectWords(page, '#activityMainText', answer);
    for (const answer of answers) {
      await until(`"${answer}" is marked`, () =>
        page.$$eval(
          '#activityMainText #activityHighlightedText',
          (marks, text) => marks.some((e) => e.textContent === text),
          answer,
        ),
      );
    }
  },
  transform_aspect: async (page, answers) => {
    for (const [index, answer] of answers.entries())
      await write(page, `#sentence-${index}`, answer);
  },
};
