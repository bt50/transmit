const express = require('express');
const {
  createTransfer,
  listTransfers,
  getTransferById,
  cancelTransfer,
} = require('../controllers/transferController');

const router = express.Router();

router.post('/transfers', createTransfer);
router.get('/transfers', listTransfers);
router.get('/transfers/:id', getTransferById);
router.patch('/transfers/:id/cancel', cancelTransfer);

module.exports = router;
