import express from 'express';
import { getCode } from 'iso-4217';

const app = express();
app.use(express.json());

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  idempotencyKey: string;
}

const payments = new Map<string, Payment>();
const idempotencyIndex = new Map<string, string>(); // key -> paymentId

app.post('/payments', (req, res) => {
  const { amount, currency } = req.body;
  const idempotencyKey = req.headers['idempotency-key'] as string;

  // Input validation
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number' });
  }
  if (!currency || !getCode(currency)) {
    return res.status(400).json({ error: 'currency must be a valid ISO 4217 code' });
  }
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Idempotency-Key header is required' });
  }

  // Idempotency: return existing payment if key already used
  const existingId = idempotencyIndex.get(idempotencyKey);
  if (existingId) {
    return res.status(200).json(payments.get(existingId));
  }

  const payment: Payment = {
    id: crypto.randomUUID(),
    amount,
    currency,
    status: 'pending',
    createdAt: new Date().toISOString(),
    idempotencyKey,
  };
  payments.set(payment.id, payment);
  idempotencyIndex.set(idempotencyKey, payment.id);
  res.status(201).json(payment);
});

app.get('/payments/:id', (req, res) => {
  const payment = payments.get(req.params.id);
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  res.json(payment);
});

export default app;
