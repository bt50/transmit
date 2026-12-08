-- Transmit Transfers Service - MySQL 8.0 Schema & Sample Data
-- Task 1: Database (customers, recipients, transfers)

DROP TABLE IF EXISTS transfers;
DROP TABLE IF EXISTS recipients;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_customers_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE recipients (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    country VARCHAR(80) NOT NULL DEFAULT 'Zimbabwe',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_recipients_customer_id (customer_id),
    CONSTRAINT fk_recipients_customer
        FOREIGN KEY (customer_id) REFERENCES customers (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transfers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_id BIGINT UNSIGNED NOT NULL,
    recipient_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    fee DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('PENDING', 'PAID', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_transfers_customer_created (customer_id, created_at),
    KEY idx_transfers_status_created (status, created_at),
    CONSTRAINT fk_transfers_customer
        FOREIGN KEY (customer_id) REFERENCES customers (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_transfers_recipient
        FOREIGN KEY (recipient_id) REFERENCES recipients (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_transfers_amount CHECK (amount >= 10.00 AND amount <= 1000.00),
    CONSTRAINT chk_transfers_fee CHECK (fee >= 2.00),
    CONSTRAINT chk_transfers_total CHECK (total = amount + fee)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Sample Data (synthetic test records only)
-- 4 customers (customer 4 has never sent a transfer, for Query (c))
-- 5 recipients
-- 12 transfers across all 4 statuses and multiple dates/months
-- ---------------------------------------------------------------------------

INSERT INTO customers (id, full_name, email, phone) VALUES
    (1, 'Tendai Moyo', 'tendai.moyo@example.com', '+263771000101'),
    (2, 'Chido Ndlovu', 'chido.ndlovu@example.com', '+263772000202'),
    (3, 'Tatenda Sibanda', 'tatenda.sibanda@example.com', '+263773000303'),
    (4, 'Rudo Chikwanda', 'rudo.chikwanda@example.com', '+263774000404');

INSERT INTO recipients (id, customer_id, full_name, phone, country) VALUES
    (1, 1, 'Kudzai Moyo', '+263771111111', 'Zimbabwe'),
    (2, 1, 'Nyasha Mutasa', '+263771222222', 'Zimbabwe'),
    (3, 2, 'Farai Ndlovu', '+263772333333', 'Zimbabwe'),
    (4, 2, 'Tafadzwa Gumbo', '+263772444444', 'South Africa'),
    (5, 3, 'Vimbai Sibanda', '+263773555555', 'Zimbabwe');

INSERT INTO transfers (customer_id, recipient_id, amount, fee, total, status, created_at) VALUES
    -- Customer 1 transfers
    (1, 1, 100.00, 3.00, 103.00, 'PAID', NOW() - INTERVAL 5 DAY),
    (1, 2, 50.00, 2.00, 52.00, 'PENDING', NOW() - INTERVAL 3 HOUR),
    (1, 1, 250.00, 7.50, 257.50, 'FAILED', NOW() - INTERVAL 2 DAY),
    (1, 2, 10.00, 2.00, 12.00, 'PENDING', NOW() - INTERVAL 15 MINUTE),
    (1, 1, 20.00, 2.00, 22.00, 'PAID', NOW() - INTERVAL 45 DAY),

    -- Customer 2 transfers
    (2, 3, 1000.00, 30.00, 1030.00, 'PAID', NOW() - INTERVAL 4 DAY),
    (2, 4, 66.67, 2.00, 68.67, 'PENDING', NOW() - INTERVAL 2 HOUR),
    (2, 3, 150.00, 4.50, 154.50, 'CANCELLED', NOW() - INTERVAL 1 DAY),
    (2, 4, 500.00, 15.00, 515.00, 'PAID', NOW() - INTERVAL 40 DAY),

    -- Customer 3 transfers
    (3, 5, 80.00, 2.40, 82.40, 'PAID', NOW() - INTERVAL 6 HOUR),
    (3, 5, 320.00, 9.60, 329.60, 'PENDING', NOW() - INTERVAL 1 DAY),
    (3, 5, 45.00, 2.00, 47.00, 'CANCELLED', NOW() - INTERVAL 35 DAY);
