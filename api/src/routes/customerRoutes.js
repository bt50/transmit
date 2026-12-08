const express = require('express');
const {
  listCustomers,
  getCustomerRecipients,
  getCustomerTransfers,
} = require('../controllers/customerController');

const router = express.Router();

router.get('/customers', listCustomers);
router.get('/customers/:id/recipients', getCustomerRecipients);
router.get('/customers/:id/transfers', getCustomerTransfers);

module.exports = router;
