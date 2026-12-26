/**
 * Checks the rules of Firestore against the emulator, which has to be running:
 *
 *   npm run test:rules
 */
const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host) throw new Error('This only runs with the emulator');

const documents = `http://${host}/v1/projects/demo-textoo/databases/(default)/documents`;
const game = { fields: { title: { stringValue: 'A game' } } };

// The emulator lets this token do everything, as the API does.
const ask = async (method, path, body, token) => {
  const response = await fetch(documents + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  await response.arrayBuffer();
  return response.status;
};
const query = (field) => ({
  structuredQuery: {
    from: [{ collectionId: 'games' }],
    ...(field
      ? {
          where: {
            fieldFilter: {
              field: { fieldPath: field },
              op: 'EQUAL',
              value: { stringValue: 'someone' },
            },
          },
        }
      : {}),
  },
});

const checks = [
  ['the API changes a game', 200, 'PATCH', '/games/ABC234', game, 'owner'],
  ['who has the code sees the game', 200, 'GET', '/games/ABC234'],
  ['a code without a game is empty', 404, 'GET', '/games/ZZZ234'],
  ['nobody lists the games', 403, 'GET', '/games'],
  ['nobody searches the games', 403, 'POST', ':runQuery', query()],
  [
    'nobody searches the games of a person',
    403,
    'POST',
    ':runQuery',
    query('status.organizer'),
  ],
  ['a browser does not create a game', 403, 'POST', '/games', game],
  ['a browser does not change a game', 403, 'PATCH', '/games/ABC234', game],
  ['a browser does not delete a game', 403, 'DELETE', '/games/ABC234'],
  ['a browser does not write inside', 403, 'PATCH', '/games/ABC234/a/b', game],
  ['a browser does not read inside', 403, 'GET', '/games/ABC234/a/b'],
  ['the rest is closed to read', 403, 'GET', '/others/a'],
  ['the rest is closed to write', 403, 'PATCH', '/others/a', game],
];

for (const [name, expected, ...request] of checks) {
  const status = await ask(...request);
  const fine = status === expected;
  console.log(`${fine ? 'ok' : `WRONG (${status})`}: ${name}`);
  if (!fine) process.exitCode = 1;
}
