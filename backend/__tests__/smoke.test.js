process.env.JWT_SECRET = 'test_secret';
process.env.RAZORPAY_KEY_ID = 'test_key';
process.env.RAZORPAY_KEY_SECRET = 'test_secret_key';

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  await mongoose.connect(process.env.MONGO_URI);
  app = require('../server');
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

test('health check responds ok', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('ok');
});

test('register, login, create product, add to cart', async () => {
  const sellerRes = await request(app).post('/api/auth/register').send({
    name: 'Seller One',
    email: 'seller1@test.com',
    password: 'password123',
    role: 'seller'
  });
  expect(sellerRes.status).toBe(201);
  const sellerToken = sellerRes.body.token;

  const productRes = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${sellerToken}`)
    .send({
      name: 'Test Product',
      description: 'A product for testing',
      price: 100,
      category: 'Test',
      stock: 10
    });
  expect(productRes.status).toBe(201);
  const productId = productRes.body.product._id;

  const buyerRes = await request(app).post('/api/auth/register').send({
    name: 'Buyer One',
    email: 'buyer1@test.com',
    password: 'password123'
  });
  const buyerToken = buyerRes.body.token;

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'buyer1@test.com',
    password: 'password123'
  });
  expect(loginRes.status).toBe(200);

  const cartRes = await request(app)
    .post('/api/cart/items')
    .set('Authorization', `Bearer ${buyerToken}`)
    .send({ productId, quantity: 2 });

  expect(cartRes.status).toBe(200);
  expect(cartRes.body.cart.items).toHaveLength(1);
  expect(cartRes.body.cart.items[0].quantity).toBe(2);

  const listRes = await request(app).get('/api/products');
  expect(listRes.status).toBe(200);
  expect(listRes.body.total).toBeGreaterThanOrEqual(1);
});
