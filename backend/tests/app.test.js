const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

describe('Express App Smoke Tests', () => {
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  after(() => {
    server.closeAllConnections();
    server.close();
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(data, { status: 'ok' });
  });

  it('GET /api/unknown-route returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    const data = await res.json();
    assert.equal(res.status, 404);
    assert.match(data.message, /Not Found/);
  });
});
