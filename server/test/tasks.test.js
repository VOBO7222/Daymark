import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Task } from '../src/models/Task.js';
import { Meta } from '../src/models/Meta.js';
import { initializeDemo } from '../src/services/seed.js';

let memory;
let server;
let base;

before(async () => {
  let uri = process.env.MONGODB_TEST_URI;
  if (!uri) {
    memory = await MongoMemoryServer.create();
    uri = memory.getUri();
  }
  const dbName = `daymark_test_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await mongoose.connect(uri, { dbName });
  await new Promise((resolve) => {
    server = createApp().listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 300000 });

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await memory?.stop();
});

beforeEach(async () => {
  await Task.deleteMany({});
  await Meta.deleteMany({});
});

const send = (path, method = 'GET', body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test('health check responds', async () => {
  const res = await send('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('creates a task and persists it', async () => {
  const res = await send('/api/tasks', 'POST', { title: '  Write docs ', project: 'Product', dueDate: '2026-03-01' });
  assert.equal(res.status, 201);
  const task = await res.json();
  assert.equal(task.title, 'Write docs');
  assert.equal(task.status, 'To do');
  assert.equal(task.priority, 'Medium');
  const stored = await Task.findById(task.id);
  assert.equal(stored.title, 'Write docs');
  assert.equal(stored.dueDate, '2026-03-01');
});

test('rejects invalid input with 400', async () => {
  const cases = [
    { project: 'Design' },
    { title: 'x' },
    { title: 'x', project: 'Sales' },
    { title: 'x', project: 'Design', status: 'Blocked' },
    { title: 'x', project: 'Design', dueDate: '2026-02-31' },
  ];
  for (const body of cases) {
    const res = await send('/api/tasks', 'POST', body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.ok((await res.json()).error);
  }
  assert.equal(await Task.countDocuments(), 0);
});

test('lists tasks', async () => {
  await Task.create({ title: 'A', project: 'Design' });
  await Task.create({ title: 'B', project: 'Product' });
  const res = await send('/api/tasks');
  assert.equal(res.status, 200);
  const tasks = await res.json();
  assert.equal(tasks.length, 2);
  assert.ok(tasks[0].id);
});

test('updates selected fields only', async () => {
  const task = await Task.create({ title: 'A', project: 'Design', priority: 'High' });
  const res = await send(`/api/tasks/${task.id}`, 'PATCH', { status: 'Done' });
  assert.equal(res.status, 200);
  const stored = await Task.findById(task.id);
  assert.equal(stored.status, 'Done');
  assert.equal(stored.priority, 'High');
  assert.equal(stored.title, 'A');
});

test('PATCH validates and handles missing tasks', async () => {
  const task = await Task.create({ title: 'A', project: 'Design' });
  assert.equal((await send(`/api/tasks/${task.id}`, 'PATCH', { title: '' })).status, 400);
  assert.equal((await send(`/api/tasks/${task.id}`, 'PATCH', {})).status, 400);
  const missing = new mongoose.Types.ObjectId();
  assert.equal((await send(`/api/tasks/${missing}`, 'PATCH', { status: 'Done' })).status, 404);
  assert.equal((await send('/api/tasks/not-an-id', 'PATCH', { status: 'Done' })).status, 404);
});

test('deletes a task', async () => {
  const task = await Task.create({ title: 'A', project: 'Design' });
  const res = await send(`/api/tasks/${task.id}`, 'DELETE');
  assert.equal(res.status, 204);
  assert.equal(await Task.countDocuments(), 0);
  assert.equal((await send(`/api/tasks/${task.id}`, 'DELETE')).status, 404);
});

test('malformed JSON returns 400', async () => {
  const res = await fetch(`${base}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{oops',
  });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).error);
});

test('demo seeds once and deleted examples stay deleted', async () => {
  assert.equal(await initializeDemo(), true);
  assert.equal(await Task.countDocuments(), 7);
  await Task.deleteMany({});
  assert.equal(await initializeDemo(), false);
  assert.equal(await Task.countDocuments(), 0);
});
