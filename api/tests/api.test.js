const request = require('supertest');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  pool: { end: jest.fn() },
}));

const db = require('../src/config/db');
const app = require('../src/app');

describe('Transmit Transfers API (Task 3)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    test('returns 200 {"status": "ok"} when database is reachable', async () => {
      db.query.mockResolvedValueOnce([{ 1: 1 }]);

      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });

    test('returns 503 when database cannot be reached', async () => {
      db.query.mockRejectedValueOnce(new Error('Connection refused'));

      const res = await request(app).get('/health');

      expect(res.status).toBe(503);
      expect(res.body.status).toBe('error');
    });
  });

  describe('POST /transfers', () => {
    test('creates a PENDING transfer with calculated fee and total and returns 201', async () => {
      db.query
        .mockResolvedValueOnce([{ id: 1, full_name: 'Tendai Moyo' }])
        .mockResolvedValueOnce([{ id: 2, customer_id: 1, full_name: 'Nyasha Mutasa' }])
        .mockResolvedValueOnce({ insertId: 13 })
        .mockResolvedValueOnce([
          {
            id: 13,
            customer_id: 1,
            customer_name: 'Tendai Moyo',
            recipient_id: 2,
            recipient_name: 'Nyasha Mutasa',
            amount: 100.0,
            fee: 3.0,
            total: 103.0,
            status: 'PENDING',
            created_at: new Date('2026-12-08T12:00:00.000Z'),
          },
        ]);

      const res = await request(app).post('/transfers').send({
        customerId: 1,
        recipientId: 2,
        amount: 100,
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: 13,
        customerId: 1,
        recipientId: 2,
        amount: 100,
        fee: 3,
        total: 103,
        status: 'PENDING',
      });
    });

    test('returns 400 when amount is below USD 10.00', async () => {
      const res = await request(app).post('/transfers').send({
        customerId: 1,
        recipientId: 2,
        amount: 5,
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/between USD 10\.00 and USD 1,000\.00/i);
      expect(db.query).not.toHaveBeenCalled();
    });

    test('returns 400 when amount exceeds USD 1,000.00', async () => {
      const res = await request(app).post('/transfers').send({
        customerId: 1,
        recipientId: 2,
        amount: 1500,
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/between USD 10\.00 and USD 1,000\.00/i);
    });

    test('returns 400 when recipient does not belong to customer', async () => {
      db.query
        .mockResolvedValueOnce([{ id: 1, full_name: 'Tendai Moyo' }])
        .mockResolvedValueOnce([{ id: 3, customer_id: 2, full_name: 'Farai Ndlovu' }]);

      const res = await request(app).post('/transfers').send({
        customerId: 1,
        recipientId: 3,
        amount: 50,
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/does not belong to the specified customer/i);
    });

    test('returns 400 when customer does not exist', async () => {
      db.query.mockResolvedValueOnce([]);

      const res = await request(app).post('/transfers').send({
        customerId: 999,
        recipientId: 1,
        amount: 50,
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Customer does not exist/i);
    });
  });

  describe('GET /transfers/:id', () => {
    test('returns 200 with transfer when found', async () => {
      db.query.mockResolvedValueOnce([
        {
          id: 2,
          customer_id: 1,
          customer_name: 'Tendai Moyo',
          recipient_id: 2,
          recipient_name: 'Nyasha Mutasa',
          amount: 50,
          fee: 2,
          total: 52,
          status: 'PENDING',
          created_at: new Date('2026-12-08T09:00:00.000Z'),
        },
      ]);

      const res = await request(app).get('/transfers/2');

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(2);
      expect(res.body.status).toBe('PENDING');
    });

    test('returns 404 when transfer does not exist', async () => {
      db.query.mockResolvedValueOnce([]);

      const res = await request(app).get('/transfers/999');

      expect(res.status).toBe(404);
      expect(res.body.error).toMatch(/not found/i);
    });
  });

  describe('PATCH /transfers/:id/cancel', () => {
    test('cancels a PENDING transfer and returns 200', async () => {
      db.query
        .mockResolvedValueOnce([{ id: 2, status: 'PENDING' }])
        .mockResolvedValueOnce({ affectedRows: 1 })
        .mockResolvedValueOnce([
          {
            id: 2,
            customer_id: 1,
            customer_name: 'Tendai Moyo',
            recipient_id: 2,
            recipient_name: 'Nyasha Mutasa',
            amount: 50,
            fee: 2,
            total: 52,
            status: 'CANCELLED',
            created_at: new Date('2026-12-08T09:00:00.000Z'),
          },
        ]);

      const res = await request(app).patch('/transfers/2/cancel');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('CANCELLED');
    });

    test('returns 409 when transfer is not PENDING', async () => {
      db.query.mockResolvedValueOnce([{ id: 1, status: 'PAID' }]);

      const res = await request(app).patch('/transfers/1/cancel');

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/Only PENDING transfers can be cancelled/i);
    });

    test('returns 404 when transfer does not exist', async () => {
      db.query.mockResolvedValueOnce([]);

      const res = await request(app).patch('/transfers/999/cancel');

      expect(res.status).toBe(404);
    });
  });

  describe('GET /customers/:id/transfers', () => {
    test('lists customer transfers newest first with optional ?status= filter', async () => {
      db.query
        .mockResolvedValueOnce([{ id: 1 }])
        .mockResolvedValueOnce([
          {
            id: 4,
            customer_id: 1,
            customer_name: 'Tendai Moyo',
            recipient_id: 2,
            recipient_name: 'Nyasha Mutasa',
            amount: 10,
            fee: 2,
            total: 12,
            status: 'PENDING',
            created_at: new Date('2026-12-08T11:45:00.000Z'),
          },
        ]);

      const res = await request(app).get('/customers/1/transfers?status=PENDING');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].status).toBe('PENDING');
      expect(db.query).toHaveBeenLastCalledWith(
        expect.stringContaining('ORDER BY t.created_at DESC'),
        [1, 'PENDING']
      );
    });

    test('returns 400 for invalid ?status= filter', async () => {
      const res = await request(app).get('/customers/1/transfers?status=BOGUS');

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Invalid status filter/i);
    });

    test('returns 404 when customer does not exist', async () => {
      db.query.mockResolvedValueOnce([]);

      const res = await request(app).get('/customers/999/transfers');

      expect(res.status).toBe(404);
    });
  });
});
