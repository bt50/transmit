const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/healthRoutes');
const transferRoutes = require('./routes/transferRoutes');
const customerRoutes = require('./routes/customerRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json());

// Handle malformed JSON bodies cleanly with 400
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }
  return next(err);
});

app.use(healthRoutes);
app.use(transferRoutes);
app.use(customerRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
