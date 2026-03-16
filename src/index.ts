import express from 'express';

const app = express();
app.use(express.json());

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

const payments = new Map<string, Payment>();

app.post('/payments', (req, res) => {
  const { amount, currency } = req.body;
  const payment: Payment = {
    id: crypto.randomUUID(),
    amount,
    currency,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  payments.set(payment.id, payment);
  res.status(201).json(payment);
});

app.get('/payments/:id', (req, res) => {
  const payment = payments.get(req.params.id);
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  res.json(payment);
});

// No input validation, no idempotency, no retry logic
// No tests exist for this service

export default app;
