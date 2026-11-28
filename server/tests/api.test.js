import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { connectDatabase } from '../src/db.js';
import { seedAdmin } from '../src/seedAdmin.js';
import { User } from '../src/models/User.js';

let mongo;
let userToken;
let adminToken;
const ids = {};

const samples = {
  contacts: {
    firstname: 'Test',
    lastname: 'Contact',
    email: 'test.contact@example.com',
    message: 'Initial message',
  },
  education: {
    title: 'Test Qualification',
    firstname: 'Nihad',
    lastname: 'Idelah',
    email: 'nihad@example.com',
    completion: '2026-11-02',
    description: 'Initial description',
  },
  projects: {
    title: 'Test Project',
    firstname: 'Nihad',
    lastname: 'Idelah',
    email: 'nihad@example.com',
    completion: '2026-11-02',
    description: 'Initial description',
  },
};

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'portfolio-api-test' } });
  await connectDatabase(mongo.getUri());
  await seedAdmin();
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test('health endpoint responds without authentication', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.equal(response.body.success, true);
});

test('protected resources reject anonymous requests', async () => {
  const response = await request(app).get('/api/projects').expect(401);
  assert.match(response.body.message, /sign in/i);
});

test('signup creates a user with a hashed password and user role', async () => {
  const details = { name: 'Read Only User', email: 'viewer@example.com', password: 'Viewer123!' };
  const response = await request(app).post('/auth/signup').send(details).expect(201);
  userToken = response.body.token;
  assert.equal(response.body.user.role, 'user');
  assert.equal(response.body.user.password, undefined);

  const saved = await User.findOne({ email: details.email }).select('+password');
  assert.notEqual(saved.password, details.password);
  assert.equal(await saved.comparePassword(details.password), true);
});

test('duplicate signup is rejected', async () => {
  await request(app)
    .post('/auth/signup')
    .send({ name: 'Duplicate', email: 'viewer@example.com', password: 'Viewer123!' })
    .expect(409);
});

test('admin and user can sign in with JWT returned', async () => {
  const admin = await request(app)
    .post('/auth/signin')
    .send({ email: 'admin@nihadportfolio.com', password: 'Admin123!' })
    .expect(200);
  adminToken = admin.body.token;
  assert.equal(admin.body.user.role, 'admin');

  const user = await request(app)
    .post('/auth/signin')
    .send({ email: 'viewer@example.com', password: 'Viewer123!' })
    .expect(200);
  assert.equal(user.body.user.role, 'user');
});

test('signin rejects an invalid password', async () => {
  await request(app)
    .post('/auth/signin')
    .send({ email: 'viewer@example.com', password: 'incorrect' })
    .expect(401);
});

test('users can read but cannot create, update, or delete', async () => {
  await request(app).get('/api/contacts').set(auth(userToken)).expect(200);
  await request(app).post('/api/contacts').set(auth(userToken)).send(samples.contacts).expect(403);
});

test('API validation rejects incomplete admin submissions', async () => {
  const response = await request(app)
    .post('/api/education')
    .set(auth(adminToken))
    .send({ title: 'Incomplete' })
    .expect(422);
  assert.ok(response.body.errors.length > 0);
});

for (const resource of Object.keys(samples)) {
  test(`admin performs full CRUD for ${resource}`, async () => {
    const create = await request(app)
      .post(`/api/${resource}`)
      .set(auth(adminToken))
      .send(samples[resource])
      .expect(201);
    ids[resource] = create.body.data._id;

    const list = await request(app).get(`/api/${resource}`).set(auth(userToken)).expect(200);
    assert.equal(list.body.count, 1);

    const get = await request(app).get(`/api/${resource}/${ids[resource]}`).set(auth(userToken)).expect(200);
    assert.equal(get.body.data._id, ids[resource]);

    const changes = resource === 'contacts'
      ? { ...samples[resource], message: 'Updated message' }
      : { ...samples[resource], description: 'Updated description' };
    const update = await request(app)
      .put(`/api/${resource}/${ids[resource]}`)
      .set(auth(adminToken))
      .send(changes)
      .expect(200);
    assert.equal(update.body.data[resource === 'contacts' ? 'message' : 'description'], resource === 'contacts' ? 'Updated message' : 'Updated description');

    await request(app)
      .put(`/api/${resource}/${ids[resource]}`)
      .set(auth(userToken))
      .send(changes)
      .expect(403);
    await request(app).delete(`/api/${resource}/${ids[resource]}`).set(auth(userToken)).expect(403);

    await request(app).delete(`/api/${resource}/${ids[resource]}`).set(auth(adminToken)).expect(200);
    await request(app).get(`/api/${resource}/${ids[resource]}`).set(auth(adminToken)).expect(404);
  });
}

test('signout returns a success response', async () => {
  const response = await request(app).get('/auth/signout').expect(200);
  assert.equal(response.body.success, true);
});
