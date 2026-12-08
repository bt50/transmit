const db = require('../config/db');
const {
  VALID_STATUSES,
  parsePositiveInt,
  parseStatusFilter,
  formatTransferRow,
} = require('../utils/validation');
const { TRANSFER_SELECT } = require('./transferController');

async function listCustomers(req, res, next) {
  try {
    const rows = await db.query(
      'SELECT id, full_name, email, phone, created_at FROM customers ORDER BY id ASC'
    );
    return res.status(200).json(
      rows.map((row) => ({
        id: Number(row.id),
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
      }))
    );
  } catch (err) {
    return next(err);
  }
}

async function getCustomerRecipients(req, res, next) {
  try {
    const customerId = parsePositiveInt(req.params.id);
    if (!customerId) {
      return res.status(400).json({ error: 'Customer id must be a positive integer' });
    }

    const customers = await db.query('SELECT id FROM customers WHERE id = ?', [customerId]);
    if (customers.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const rows = await db.query(
      'SELECT id, customer_id, full_name, phone, country, created_at FROM recipients WHERE customer_id = ? ORDER BY id ASC',
      [customerId]
    );

    return res.status(200).json(
      rows.map((row) => ({
        id: Number(row.id),
        customerId: Number(row.customer_id),
        fullName: row.full_name,
        phone: row.phone,
        country: row.country,
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
      }))
    );
  } catch (err) {
    return next(err);
  }
}

async function getCustomerTransfers(req, res, next) {
  try {
    const customerId = parsePositiveInt(req.params.id);
    if (!customerId) {
      return res.status(400).json({ error: 'Customer id must be a positive integer' });
    }

    const { status, valid } = parseStatusFilter(req.query.status);
    if (!valid) {
      return res.status(400).json({
        error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const customers = await db.query('SELECT id FROM customers WHERE id = ?', [customerId]);
    if (customers.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const params = [customerId];
    let sql = `${TRANSFER_SELECT} WHERE t.customer_id = ?`;
    if (status) {
      sql += ' AND t.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY t.created_at DESC, t.id DESC';

    const rows = await db.query(sql, params);
    return res.status(200).json(rows.map(formatTransferRow));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listCustomers,
  getCustomerRecipients,
  getCustomerTransfers,
};
