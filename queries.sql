-- Transmit Transfers Service - Reporting Queries (MySQL 8.0)
-- Task 1: queries.sql

-- (a) List PENDING transfers older than 1 hour, with customer and recipient names
SELECT
    t.id AS transfer_id,
    c.full_name AS customer_name,
    r.full_name AS recipient_name,
    t.amount,
    t.fee,
    t.total,
    t.status,
    t.created_at
FROM transfers t
INNER JOIN customers c ON c.id = t.customer_id
INNER JOIN recipients r ON r.id = t.recipient_id
WHERE t.status = 'PENDING'
  AND t.created_at < NOW() - INTERVAL 1 HOUR
ORDER BY t.created_at ASC;

-- (b) Show the total amount and total fees per customer for this month, highest first
-- Assumption: includes all transfers created in the current calendar month.
-- To restrict to settled/active transfers only, add: AND t.status IN ('PENDING', 'PAID')
SELECT
    c.id AS customer_id,
    c.full_name AS customer_name,
    COUNT(t.id) AS transfer_count,
    ROUND(COALESCE(SUM(t.amount), 0), 2) AS total_amount,
    ROUND(COALESCE(SUM(t.fee), 0), 2) AS total_fees
FROM customers c
INNER JOIN transfers t ON t.customer_id = c.id
WHERE t.created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
  AND t.created_at < DATE_FORMAT(CURDATE(), '%Y-%m-01') + INTERVAL 1 MONTH
GROUP BY c.id, c.full_name
ORDER BY total_amount DESC, total_fees DESC;

-- (c) List customers who have never sent a transfer
SELECT
    c.id,
    c.full_name,
    c.email,
    c.phone,
    c.created_at
FROM customers c
LEFT JOIN transfers t ON t.customer_id = c.id
WHERE t.id IS NULL
ORDER BY c.id ASC;
