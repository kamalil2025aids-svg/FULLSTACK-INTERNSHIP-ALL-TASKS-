const request = require('supertest');
const app = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./testDb');

describe('Dashboard & Analytics API (/api/tasks)', () => {
  let authToken;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    // Register a fresh test user and obtain a valid JWT token
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Dashboard User',
      email: 'dashboard@example.com',
      password: 'password123',
    });

    authToken = registerRes.body.token;
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('Dashboard API (GET /api/tasks)', () => {
    it('should retrieve dashboard tasks and support status/search filters', async () => {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Prepare Q4 report',
          description: 'Quarterly summary',
          status: 'Doing',
          priority: 'High',
        });

      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Setup database backup',
          status: 'To Do',
          priority: 'Low',
        });

      const allRes = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(allRes.statusCode).toBe(200);
      expect(Array.isArray(allRes.body)).toBe(true);
      expect(allRes.body).toHaveLength(2);

      // Verify Dashboard status filtering
      const doingRes = await request(app)
        .get('/api/tasks?status=Doing')
        .set('Authorization', `Bearer ${authToken}`);

      expect(doingRes.statusCode).toBe(200);
      expect(doingRes.body).toHaveLength(1);
      expect(doingRes.body[0].title).toBe('Prepare Q4 report');

      // Verify Dashboard title search filtering
      const searchRes = await request(app)
        .get('/api/tasks?search=backup')
        .set('Authorization', `Bearer ${authToken}`);

      expect(searchRes.statusCode).toBe(200);
      expect(searchRes.body).toHaveLength(1);
      expect(searchRes.body[0].title).toBe('Setup database backup');
    });

    it('should block unauthorized access without a token', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Not authorized, no token provided');
    });

    it('should block access with an invalid token', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Not authorized, invalid token');
    });
  });

  describe('Analytics Data API (GET /api/tasks)', () => {
    it('should return task records with status and priority breakdowns for Analytics', async () => {
      const sampleTasks = [
        { title: 'Task One', status: 'To Do', priority: 'High' },
        { title: 'Task Two', status: 'Doing', priority: 'Medium' },
        { title: 'Task Three', status: 'Done', priority: 'High' },
      ];

      for (const task of sampleTasks) {
        await request(app)
          .post('/api/tasks')
          .set('Authorization', `Bearer ${authToken}`)
          .send(task);
      }

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveLength(3);

      const todoCount = res.body.filter((t) => t.status === 'To Do').length;
      const doingCount = res.body.filter((t) => t.status === 'Doing').length;
      const doneCount = res.body.filter((t) => t.status === 'Done').length;
      const highPriorityCount = res.body.filter(
        (t) => t.priority === 'High'
      ).length;

      expect(todoCount).toBe(1);
      expect(doingCount).toBe(1);
      expect(doneCount).toBe(1);
      expect(highPriorityCount).toBe(2);
    });

    it('should block unauthorized analytics retrieval without a token', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Not authorized, no token provided');
    });

    it('should block analytics retrieval with an invalid token', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer expired_or_fake_token');

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Not authorized, invalid token');
    });
  });
});
