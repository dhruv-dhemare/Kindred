import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';

test('health endpoint reports service status', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown routes return a structured not found response', async () => {
  const response = await request(app).get('/api/does-not-exist');
  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'Route not found');
});

test('protected endpoints reject requests without authentication', async () => {
  const response = await request(app).get('/api/stores');
  assert.equal(response.status, 401);
  assert.equal(response.body.error, 'Authentication required');
});
