const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { startTestDb } = require('./testDb');

process.env.JWT_SECRET = 'test-secret-for-auth-integration-tests';
process.env.JWT_EXPIRES_IN = '1d';

const app = require('../app');
const User = require('../models/User');
const Habit = require('../models/Habit');

function extractCookies(res) {
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const map = {};
  for (const raw of setCookies) {
    const [pair] = raw.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      map[pair.slice(0, eqIdx).trim()] = pair.slice(eqIdx + 1).trim();
    }
  }
  return { rawHeaders: setCookies, map };
}

function buildCookieHeader(cookieMap) {
  return Object.entries(cookieMap)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

describe('Auth, CSRF & User Data Isolation Integration Tests', () => {
  let dbHandle;
  let server;
  let baseUrl;

  before(async () => {
    dbHandle = await startTestDb();
    server = app.listen(0);
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    server.closeAllConnections();
    server.close();
    if (dbHandle) await dbHandle.cleanup();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Habit.deleteMany({});
  });

  async function registerUser(username, password) {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    const cookies = extractCookies(res);
    return { res, data, cookies };
  }

  it('hashes password on register, sets HttpOnly cookie, and never leaks password', async () => {
    const { res, data, cookies } = await registerUser('alice', 'secret123');
    assert.equal(res.status, 201);
    assert.equal(data.username, 'alice');
    assert.equal(data.password, undefined);

    const tokenHeader = cookies.rawHeaders.find((c) => c.startsWith('token='));
    assert.ok(tokenHeader);
    assert.match(tokenHeader, /HttpOnly/i);
    assert.ok(cookies.map.csrfToken);

    const dbUser = await User.findOne({ username: 'alice' }).select('+password');
    assert.notEqual(dbUser.password, 'secret123');
    assert.ok(dbUser.password.startsWith('$2'));
  });

  it('rejects duplicate username with 409 and bad password with 401', async () => {
    await registerUser('alice', 'secret123');

    const dup = await registerUser('alice', 'another123');
    assert.equal(dup.res.status, 409);

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice', password: 'wrongpassword' }),
    });
    assert.equal(badLogin.status, 401);
  });

  it('blocks unauthenticated requests and enforces CSRF token on mutations', async () => {
    const unauth = await fetch(`${baseUrl}/api/habits`);
    assert.equal(unauth.status, 401);

    const { cookies } = await registerUser('alice', 'secret123');
    const cookieHeader = buildCookieHeader(cookies.map);

    // Missing X-CSRF-Token should fail with 403
    const noCsrf = await fetch(`${baseUrl}/api/habits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ title: 'Drink water' }),
    });
    assert.equal(noCsrf.status, 403);

    // Matching X-CSRF-Token should succeed with 201
    const withCsrf = await fetch(`${baseUrl}/api/habits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
        'X-CSRF-Token': cookies.map.csrfToken,
      },
      body: JSON.stringify({ title: 'Drink water' }),
    });
    assert.equal(withCsrf.status, 201);
  });

  it('enforces strict user data isolation (prevents IDOR)', async () => {
    const alice = await registerUser('alice', 'secret123');
    const bob = await registerUser('bob', 'secret123');

    const createRes = await fetch(`${baseUrl}/api/habits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: buildCookieHeader(alice.cookies.map),
        'X-CSRF-Token': alice.cookies.map.csrfToken,
      },
      body: JSON.stringify({ title: 'Alice private habit' }),
    });
    const aliceHabit = await createRes.json();
    assert.equal(createRes.status, 201);

    // Bob cannot see Alice's habit
    const bobListRes = await fetch(`${baseUrl}/api/habits`, {
      headers: { Cookie: buildCookieHeader(bob.cookies.map) },
    });
    const bobList = await bobListRes.json();
    assert.equal(bobListRes.status, 200);
    assert.deepEqual(bobList, []);

    // Bob cannot update or delete Alice's habit
    const bobPatch = await fetch(`${baseUrl}/api/habits/${aliceHabit._id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: buildCookieHeader(bob.cookies.map),
        'X-CSRF-Token': bob.cookies.map.csrfToken,
      },
      body: JSON.stringify({ isArchived: true }),
    });
    assert.equal(bobPatch.status, 404);

    const bobDelete = await fetch(`${baseUrl}/api/habits/${aliceHabit._id}`, {
      method: 'DELETE',
      headers: {
        Cookie: buildCookieHeader(bob.cookies.map),
        'X-CSRF-Token': bob.cookies.map.csrfToken,
      },
    });
    assert.equal(bobDelete.status, 404);
  });

  it('clears session cookie on logout', async () => {
    const { cookies } = await registerUser('alice', 'secret123');

    const meBefore = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: buildCookieHeader(cookies.map) },
    });
    assert.equal(meBefore.status, 200);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: buildCookieHeader(cookies.map),
        'X-CSRF-Token': cookies.map.csrfToken,
      },
    });
    assert.equal(logoutRes.status, 200);
    const cleared = extractCookies(logoutRes);
    assert.equal(cleared.map.token, '');
  });
});
