const request = require('supertest');
const app = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./testDb');

describe('Authentication API (/api/auth)', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user with valid data', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Kamali',
        email: 'kamali@example.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({
        name: 'Kamali',
        email: 'kamali@example.com',
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should fail when required fields are missing', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'missing@example.com',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Please provide name, email, and password');
    });

    it('should fail when email format is invalid', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'not-a-valid-email',
        password: 'password123',
      });

      expect(res.statusCode).toBe(500);
      expect(res.body.message).toContain('Please enter a valid email address');
    });

    it('should fail when registering with a duplicate email', async () => {
      const userPayload = {
        name: 'Kamali',
        email: 'duplicate@example.com',
        password: 'password123',
      };

      await request(app).post('/api/auth/register').send(userPayload);
      const duplicateRes = await request(app)
        .post('/api/auth/register')
        .send(userPayload);

      expect(duplicateRes.statusCode).toBe(400);
      expect(duplicateRes.body.message).toBe(
        'User already exists with this email'
      );
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login Tester',
        email: 'tester@example.com',
        password: 'secret123',
      });
    });

    it('should login successfully with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'tester@example.com',
        password: 'secret123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({
        name: 'Login Tester',
        email: 'tester@example.com',
      });
    });

    it('should fail with an incorrect password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'tester@example.com',
        password: 'wrongpassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('should fail for a non-existing user', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'unknown@example.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('should fail when email or password is missing', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'tester@example.com',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Please provide email and password');
    });
  });
});
