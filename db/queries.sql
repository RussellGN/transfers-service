-- 1. Pending transfers older than one hour, including customer and recipient names.
SELECT
    t.*,
    c.name AS customer_name,
    r.name AS recipient_name
FROM
    transfers t
    JOIN customers c ON c.id = t.customer_id
    JOIN recipients r ON r.id = t.recipient_id
WHERE
    t.status = 'PENDING'
    AND t.created_at < CURRENT_TIMESTAMP - INTERVAL '1 hour'
ORDER BY
    t.created_at ASC;

-- 2. Total transfer amounts and fees per customer for the current month, highest first.
SELECT
    c.id AS customer_id,
    c.name AS customer_name,
    SUM(t.amount) AS total_amount,
    SUM(t.fee) AS total_fees
FROM
    customers c
    JOIN transfers t ON t.customer_id = c.id
WHERE
    t.created_at >= DATE_TRUNC ('month', CURRENT_TIMESTAMP)
    AND t.created_at < DATE_TRUNC ('month', CURRENT_TIMESTAMP) + INTERVAL '1 month'
GROUP BY
    c.id
ORDER BY
    total_amount DESC;

-- 3. Customers who have never made a transfer.
SELECT
    c.id,
    c.name
FROM
    customers c
WHERE
    NOT EXISTS (
        SELECT
            1
        FROM
            transfers t
        WHERE
            t.customer_id = c.id
    )
ORDER BY
    c.name ASC,
    c.id ASC;