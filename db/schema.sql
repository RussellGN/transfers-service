CREATE TYPE transfer_status AS ENUM ('PENDING', 'PAID', 'FAILED', 'CANCELLED');

CREATE TABLE
    customers (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name TEXT NOT NULL CHECK (btrim (name) <> '')
    );

CREATE TABLE
    recipients (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        customer_id BIGINT NOT NULL REFERENCES customers (id),
        name TEXT NOT NULL CHECK (btrim (name) <> ''),
        CONSTRAINT recipients_customer_id_id_unique UNIQUE (customer_id, id)
    );

CREATE TABLE
    transfers (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        customer_id BIGINT NOT NULL REFERENCES customers (id),
        recipient_id BIGINT NOT NULL,
        amount NUMERIC(6, 2) NOT NULL,
        fee NUMERIC(6, 2) NOT NULL,
        total NUMERIC(6, 2) NOT NULL,
        status transfer_status NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT transfers_recipient_ownership_fk FOREIGN KEY (customer_id, recipient_id) REFERENCES recipients (customer_id, id),
        CONSTRAINT transfers_amount_check CHECK (amount BETWEEN 10.00 AND 1000.00),
        CONSTRAINT transfers_fee_check CHECK (fee = GREATEST (2.00, ROUND(amount * 0.03, 2))),
        CONSTRAINT transfers_total_check CHECK (total = amount + fee)
    );

CREATE INDEX transfers_customer_created_at_idx ON transfers (customer_id, created_at DESC);

CREATE INDEX transfers_pending_created_at_idx ON transfers (created_at)
WHERE
    status = 'PENDING';