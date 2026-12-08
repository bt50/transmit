const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const app = require('./app');
const { pool } = require('./config/db');

const PORT = Number(process.env.PORT || 4000);

const server = app.listen(PORT, () => {
  console.log(`Transmit Transfers API listening on port ${PORT}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
