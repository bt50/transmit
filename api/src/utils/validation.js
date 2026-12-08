const VALID_STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'];

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function parseAmount(value) {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return null;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  if (Math.round(num * 100) / 100 !== num) {
    return null;
  }
  return num;
}

function parseStatusFilter(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return { status: null, valid: true };
  }
  const normalized = String(value).trim().toUpperCase();
  if (!VALID_STATUSES.includes(normalized)) {
    return { status: null, valid: false };
  }
  return { status: normalized, valid: true };
}

function formatTransferRow(row) {
  return {
    id: Number(row.id),
    customerId: Number(row.customer_id),
    customerName: row.customer_name || undefined,
    recipientId: Number(row.recipient_id),
    recipientName: row.recipient_name || undefined,
    amount: Number(row.amount),
    fee: Number(row.fee),
    total: Number(row.total),
    status: row.status,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

module.exports = {
  VALID_STATUSES,
  parsePositiveInt,
  parseAmount,
  parseStatusFilter,
  formatTransferRow,
};
