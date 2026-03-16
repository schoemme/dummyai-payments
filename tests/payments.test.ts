import request from 'supertest';
import app from '../src/index';

describe('POST /payments', () => {
  it('creates a payment with valid input', async () => {
    const res = await request(app).post('/payments')
      .set('Idempotency-Key', 'key-001')
      .send({ amount: 99.99, currency: 'USD' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('pending');
  });

  it('rejects negative amount', async () => {
    const res = await request(app).post('/payments')
      .set('Idempotency-Key', 'key-002')
      .send({ amount: -10, currency: 'USD' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/positive/);
  });

  it('rejects invalid currency', async () => {
    const res = await request(app).post('/payments')
      .set('Idempotency-Key', 'key-003')
      .send({ amount: 50, currency: 'FAKE' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/ISO 4217/);
  });

  it('requires idempotency key', async () => {
    const res = await request(app).post('/payments').send({ amount: 50, currency: 'EUR' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Idempotency-Key/);
  });

  it('returns same payment for duplicate idempotency key', async () => {
    const first = await request(app).post('/payments')
      .set('Idempotency-Key', 'key-idem-001')
      .send({ amount: 25, currency: 'GBP' });
    const second = await request(app).post('/payments')
      .set('Idempotency-Key', 'key-idem-001')
      .send({ amount: 25, currency: 'GBP' });
    expect(first.body.id).toBe(second.body.id);
    expect(second.status).toBe(200);
  });
});
