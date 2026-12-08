# Transmit Transfers Service (v1)

First version of Transmit's USD transfers service built with **ReactJS**, **Node.js (Express)**, and **MySQL 8.0**.

---

## Where I Chose to Focus & Why

I focused primarily on **Backend + Full-Stack Integration** (with a clean ReactJS client):
- Strict request validation, clear error responses (`400`, `404`, `409`, `503`), and exact fee calculation (`calculateFee`) shared across endpoints.
- A relational **MySQL** schema with foreign keys, `CHECK` constraints, and indexes, paired with the three reporting queries.
- A lightweight **ReactJS** dashboard (**Transmit**) so transfers can be created (with live fee preview), filtered by customer/status, looked up by ID, and cancelled end-to-end.

---

## Assumptions

1. **MySQL 8.0 instead of PostgreSQL**: Built on MySQL 8.0 (using `ENUM`, `DECIMAL(10,2)`, and `CHECK` constraints supported in MySQL 8.0.16+) to match the requested React + MySQL stack.
2. **Inclusive transfer limits**: Amounts between `USD 10.00` and `USD 1,000.00` are inclusive (consistent with the test cases `10.00` and `1000.00` in Task 2).
3. **Monthly totals query (`queries.sql` part b)**: Sums all transfers created in the current calendar month. A comment in `queries.sql` shows how to restrict to `status IN ('PENDING', 'PAID')` if cancelled/failed transfers should be excluded.
4. **Input precision**: Transfer amounts accept up to 2 decimal places (`USD` cents).

---

## Project Structure

```text
transmit-transfers/
├── schema.sql                 # MySQL 8.0 tables, constraints, and sample data
├── queries.sql                # Task 1 reporting queries (a, b, c)
├── docker-compose.yml         # Starts MySQL, Express API, and React UI together
├── .env.example               # Sample environment configuration (no real secrets)
├── .github/workflows/ci.yml   # GitHub Actions CI (API tests, React build, SQL check)
├── api/                       # Node.js + Express REST API & Jest unit/API tests
└── web/                       # ReactJS (Vite) frontend
```

---

## How to Start the Service

### Option 1: Docker Compose (Recommended — One Command)

1. Copy the sample environment file and adjust values if needed:
   ```bash
   cp .env.example .env
   ```
2. Start MySQL (auto-loads `schema.sql`), the API, and the React UI:
   ```bash
   docker compose up --build
   ```
3. Open the services:
   - **ReactJS Web UI**: http://localhost:3000
   - **API**: http://localhost:4000 (health check: http://localhost:4000/health)
   - **MySQL**: `localhost:3306`

To reset the database from scratch:
```bash
docker compose down -v
docker compose up --build
```

### Option 2: Run Locally (Without Docker)

1. Create a MySQL 8.0 database and load `schema.sql`:
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS transmit_transfers;"
   mysql -u root -p transmit_transfers < schema.sql
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your local MySQL credentials
   ```
3. Start the API:
   ```bash
   cd api
   npm install
   npm start
   ```
4. Start the ReactJS frontend (in another terminal):
   ```bash
   cd web
   npm install
   npm run dev
   ```

---

## How to Run the Tests

Unit tests for `calculateFee` (Task 2) and endpoint tests for `GET /health`, `POST /transfers`, `GET /transfers/:id`, `PATCH /transfers/:id/cancel`, and `GET /customers/:id/transfers` (Task 3):

```bash
cd api
npm install
npm test
```

---

## Running the SQL Queries (`queries.sql`)

With Docker running:
```bash
docker compose exec -T db mysql -u root -p"$MYSQL_ROOT_PASSWORD" transmit_transfers < queries.sql
```
Or directly against local MySQL:
```bash
mysql -u transmit_user -p transmit_transfers < queries.sql
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns `{"status":"ok"}` or `503` if MySQL is unreachable |
| `POST` | `/transfers` | Validates customer, recipient ownership, and amount (`10–1000`), computes fee & total, saves as `PENDING` (`201`) |
| `GET` | `/transfers/:id` | Returns a single transfer (`200`) or `404` |
| `PATCH` | `/transfers/:id/cancel` | Cancels a `PENDING` transfer (`200`) or returns `409` if not `PENDING` |
| `GET` | `/customers/:id/transfers` | Lists a customer's transfers newest first; supports `?status=` |
| `GET` | `/customers` | Lists customers (used by the React UI) |
| `GET` | `/customers/:id/recipients` | Lists saved recipients for a customer (used by the React UI) |
| `GET` | `/transfers` | Lists all transfers newest first; supports `?status=` (used by the React UI) |

---

## What I Would Do Next

1. **Idempotency keys** on `POST /transfers` (`Idempotency-Key` header) to prevent duplicate transfers on network retries.
2. **Async settlement worker & webhooks**: Transition `PENDING` transfers to `PAID` or `FAILED` via a payment processor integration and audit log table.
3. **Authentication & authorization**: JWT/session auth so customers can only view and create transfers on their own accounts.
4. **Database migrations**: Manage schema evolution with a migration tool (e.g., Flyway, Knex, or Prisma) rather than a single `schema.sql`.
5. **Pagination & OpenAPI docs**: Cursor pagination on transfer listing endpoints and Swagger/OpenAPI documentation.
