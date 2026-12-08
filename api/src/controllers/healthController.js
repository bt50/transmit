const db = require('../config/db');

async function getHealth(req, res) {
  try {
    await db.query('SELECT 1');
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    return res.status(503).json({
      status: 'error',
      message: 'Database cannot be reached',
    });
  }
}

module.exports = {
  getHealth,
};
