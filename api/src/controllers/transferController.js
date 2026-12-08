const db = require('../config/db');
const { MIN_AMOUNT, MAX_AMOUNT, calculateFee, calculateTotal } = require('../utils/fee');
const {
  VALID_STATUSES,
  parsePositiveInt,
  parseAmount,
  parseStatusFilter,
  formatTransferRow,
} = require('../utils/validation');

const TRANSFER_SELECT = `
  SELECT
    t.id,
    t.customer_id,
    c.full_name AS customer_name,
    t.recipient_id,
    r.full_name AS recipient_name,
    t.amount,
    t.fee,
    t.total,
    t.status,
    t.created_at
  FROM transfers t
  INNER JOIN customers c ON c.id = t.customer_id
  INNER JOIN recipients r ON r.id = t.recipient_id
`;

async function createTransfer(req, res, next) {
  try {
    const { customerId, recipientId, amount } = req.body || {};

    const parsedCustomerId = parsePositiveInt(customerId);
    if (!parsedCustomerId) {
      return res.status(400).json({ error: 'customerId must be a positive integer' });
    }

    const parsedRecipientId = parsePositiveInt(recipientId);
    if (!parsedRecipientId) {
      return res.status(400).json({ error: 'recipientId must be a positive integer' });
    }

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      return res.status(400).json({
        error: 'amount must be a valid number with at most 2 decimal places',
      });
    }

    if (parsedAmount < MIN_AMOUNT || parsedAmount > MAX_AMOUNT) {
      return res.status(400).json({
        error: 'amount must be between USD 10.00 and USD 1,000.00',
      });
    }

    const customers = await db.query(
      'SELECT id, full_name FROM customers WHERE id = ?',
      [parsedCustomerId]
    );
    if (customers.length === 0) {
      return res.status(400).json({ error: 'Customer does not exist' });
    }

    const recipients = await db.query(
      'SELECT id, customer_id, full_name FROM recipients WHERE id = ?',
      [parsedRecipientId]
    );
    if (recipients.length === 0) {
      return res.status(400).json({ error: 'Recipient does not exist' });
    }

    if (Number(recipients[0].customer_id) !== parsedCustomerId) {
      return res.status(400).json({
        error: 'Recipient does not belong to the specified customer',
      });
    }

    const fee = calculateFee(parsedAmount);
    const total = calculateTotal(parsedAmount);

    const result = await db.query(
      `INSERT INTO transfers (customer_id, recipient_id, amount, fee, total, status)
       VALUES (?, ?, ?, ?, ?, 'PENDING')`,
      [parsedCustomerId, parsedRecipientId, parsedAmount, fee, total]
    );

    const createdRows = await db.query(
      `${TRANSFER_SELECT} WHERE t.id = ?`,
      [result.insertId]
    );

    return res.status(201).json(formatTransferRow(createdRows[0]));
  } catch (err) {
    return next(err);
  }
}

async function listTransfers(req, res, next) {
  try {
    const { status, valid } = parseStatusFilter(req.query.status);
    if (!valid) {
      return res.status(400).json({
        error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const params = [];
    let whereClause = '';
    if (status) {
      whereClause = 'WHERE t.status = ?';
      params.push(status);
    }

    const rows = await db.query(
      `${TRANSFER_SELECT} ${whereClause} ORDER BY t.created_at DESC, t.id DESC`,
      params
    );

    return res.status(200).json(rows.map(formatTransferRow));
  } catch (err) {
    return next(err);
  }
}

async function getTransferById(req, res, next) {
  try {
    const transferId = parsePositiveInt(req.params.id);
    if (!transferId) {
      return res.status(400).json({ error: 'Transfer id must be a positive integer' });
    }

    const rows = await db.query(
      `${TRANSFER_SELECT} WHERE t.id = ?`,
      [transferId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    return res.status(200).json(formatTransferRow(rows[0]));
  } catch (err) {
    return next(err);
  }
}

async function cancelTransfer(req, res, next) {
  try {
    const transferId = parsePositiveInt(req.params.id);
    if (!transferId) {
      return res.status(400).json({ error: 'Transfer id must be a positive integer' });
    }

    const existingRows = await db.query(
      'SELECT id, status FROM transfers WHERE id = ?',
      [transferId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    const currentStatus = existingRows[0].status;
    if (currentStatus !== 'PENDING') {
      return res.status(409).json({
        error: `Cannot cancel transfer with status ${currentStatus}. Only PENDING transfers can be cancelled.`,
      });
    }

    const updateResult = await db.query(
      "UPDATE transfers SET status = 'CANCELLED' WHERE id = ? AND status = 'PENDING'",
      [transferId]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(409).json({
        error: 'Transfer could not be cancelled because its status changed',
      });
    }

    const updatedRows = await db.query(
      `${TRANSFER_SELECT} WHERE t.id = ?`,
      [transferId]
    );

    return res.status(200).json(formatTransferRow(updatedRows[0]));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  TRANSFER_SELECT,
  createTransfer,
  listTransfers,
  getTransferById,
  cancelTransfer,
};
