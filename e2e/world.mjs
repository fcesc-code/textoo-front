/**
 * Everything the site needs, in this computer and only for the tests: the
 * built site, the API, a MongoDB in memory, the emulator of Firestore and a
 * browser that can not reach anything else.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = resolve(import.meta.dirname, '..');
const BACK = resolve(ROOT, process.env.TEXTOO_BACK ?? '../textoo-back');
const SITE = join(ROOT, 'dist/e2e');
// The ones of src/environments/environment.ts, that the API also accepts.
const API_PORT = 3000;
const SITE_PORT = 4200;
export const API = `http://localhost:${API_PORT}`;
export const WEB = `http://localhost:${SITE_PORT}`;
// With all that a new one needs, and up to 24 characters.
const PASSWORD = ['Aa', 12, '!', randomUUID().slice(0, 19)].join('');

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
};

const need = (condition, message) => {
  if (!condition) throw new Error(message);
};

export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Asks again until it is true. It says what it was waiting for. */
export async function until(what, condition, ms = 15_000) {
  const limit = Date.now() + ms;
  let last;
  do {
    try {
      const value = await condition();
      if (value) return value;
      last = undefined;
    } catch (error) {
      // The page can be changing.
      last = error;
    }
    await wait(100);
  } while (Date.now() < limit);
  throw new Error(`It did not happen: ${what}`, { cause: last });
}

const listen = (server, port) =>
  new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, 'localhost', done);
  });

/** With the same content policy as the published one, for these addresses. */
function siteServer() {
  const { hosting } = JSON.parse(readFileSync(join(ROOT, 'firebase.json')));
  const policy = hosting.headers[0].headers
    .find(({ key }) => key === 'Content-Security-Policy')
    .value.replace(
      'connect-src',
      `connect-src ${API} http://${process.env.FIRESTORE_EMULATOR_HOST}`,
    );
  return createServer((request, response) => {
    const path = join(SITE, new URL(request.url, WEB).pathname);
    const found = existsSync(path) && statSync(path).isFile();
    const file = found ? path : join(SITE, 'index.html');
    response.setHeader('content-security-policy', policy);
    response.setHeader(
      'content-type',
      TYPES[extname(file)] ?? 'application/octet-stream',
    );
    response.end(readFileSync(file));
  });
}

export async function startWorld() {
  need(
    /^(127\.0\.0\.1|localhost):/.test(process.env.FIRESTORE_EMULATOR_HOST),
    'This only runs with the emulator: npm run test:e2e',
  );
  need(existsSync(join(SITE, 'index.html')), 'Build it: npm run build:e2e');
  need(
    existsSync(join(BACK, 'dist/src/index.js')),
    `There is no built API in ${BACK}. See the README.`,
  );

  const back = createRequire(join(BACK, 'package.json'));
  const { MongoMemoryServer } = back('mongodb-memory-server-core');
  const mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('test');
  process.env.SECRET_KEY = randomUUID();
  back('@nestjs/common').Logger.overrideLogger(['error']);
  const { api } = back('./dist/src/index.js');

  const servers = [createServer(api), siteServer()];
  await listen(servers[0], API_PORT);
  await listen(servers[1], SITE_PORT);
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_BIN ?? '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });

  const call = async (method, path, { body, as } = {}) => {
    const response = await fetch(API + path, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(as ? { authorization: `Bearer ${as.token}` } : {}),
      },
      body: body && JSON.stringify(body),
    });
    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
    return { status: response.status, text, json };
  };

  const must = async (...request) => {
    const answer = await call(...request);
    need(
      answer.status < 300,
      `${request[0]} ${request[1]}: ${answer.status} ${answer.text}`,
    );
    return answer.json;
  };

  /** What went wrong in the pages. */
  const errors = [];

  return {
    call,
    must,
    errors,

    async person(alias) {
      const email = `${alias}@example.test`;
      const account = { alias, avatar: 'a', email, password: PASSWORD };
      const { user } = await must('POST', '/users', { body: account });
      const session = await must('POST', '/auth', {
        body: { email, password: PASSWORD },
      });
      return {
        id: user._id,
        alias,
        email,
        password: PASSWORD,
        token: session.accessToken,
      };
    },

    /** A browser of its own for each person, or for a visitor. */
    async open(path, person) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      const name = person?.alias ?? 'visitor';
      await page.setViewport({ width: 1200, height: 900 });
      page.on('dialog', (dialog) => dialog.accept());
      page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
      page.on('console', (message) => {
        // The browser says each answer that is not a success. And Firestore
        // looks for an image of Google when it connects again: it is blocked.
        const known = /^Failed to load resource|\/cleardot\.gif/.test(
          message.text(),
        );
        if (message.type() === 'error' && !known)
          errors.push(`${name}: ${message.text()}`);
      });
      if (person) {
        await page.evaluateOnNewDocument(
          (id, token) => {
            localStorage.setItem('userId', id);
            localStorage.setItem('accessToken', token);
          },
          person.id,
          person.token,
        );
      }
      await page.goto(WEB + path);
      return page;
    },

    async stop() {
      await browser.close();
      servers.forEach((server) => {
        server.close();
        server.closeAllConnections();
      });
      await mongo.stop();
    },
  };
}
