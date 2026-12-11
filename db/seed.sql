INSERT INTO
    customers (name)
VALUES
    ('Tendai Moyo'),
    ('Tatenda Ndlovu'),
    ('Tinashe Dube'),
    ('Farai Chikowore'),
    ('Tafadzwa Mutasa'),
    ('Kudzai Sibanda'),
    ('Nyasha Muchengeti'),
    ('Ruvimbo Zhou'),
    ('Takudzwa Mlambo'),
    ('Rutendo Nyathi');

INSERT INTO
    recipients (customer_id, name)
VALUES
    (1, 'Chipo Moyo'),
    (1, 'Rudo Moyo'),
    (2, 'Nomsa Ndlovu'),
    (2, 'Sibusiso Ndlovu'),
    (3, 'Thabo Dube'),
    (4, 'Tariro Chikowore'),
    (4, 'Tawanda Chikowore'),
    (4, 'Grace Chikowore'),
    (5, 'Tanaka Mutasa'),
    (5, 'Simbarashe Mutasa'),
    (6, 'Bongani Sibanda'),
    (6, 'Thandiwe Sibanda'),
    (7, 'Tinotenda Muchengeti'),
    (8, 'Anesu Zhou'),
    (9, 'Tadiwanashe Mlambo');

INSERT INTO
    transfers (
        customer_id,
        recipient_id,
        amount,
        fee,
        total,
        status,
        created_at
    )
VALUES
    (
        1,
        1,
        100.00,
        3.00,
        103.00,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '10 minutes'
    ),
    (
        1,
        2,
        50.00,
        2.00,
        52.00,
        'PENDING',
        CURRENT_TIMESTAMP - INTERVAL '30 minutes'
    ),
    (
        1,
        1,
        250.00,
        7.50,
        257.50,
        'PENDING',
        CURRENT_TIMESTAMP - INTERVAL '2 hours'
    ),
    (
        1,
        2,
        10.00,
        2.00,
        12.00,
        'FAILED',
        CURRENT_TIMESTAMP - INTERVAL '3 hours'
    ),
    (
        2,
        3,
        1000.00,
        30.00,
        1030.00,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    ),
    (
        2,
        4,
        66.67,
        2.00,
        68.67,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    ),
    (
        2,
        3,
        150.00,
        4.50,
        154.50,
        'PENDING',
        CURRENT_TIMESTAMP - INTERVAL '3 days'
    ),
    (
        3,
        5,
        75.00,
        2.25,
        77.25,
        'FAILED',
        CURRENT_TIMESTAMP - INTERVAL '4 hours'
    ),
    (
        3,
        5,
        200.00,
        6.00,
        206.00,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '5 days'
    ),
    (
        4,
        6,
        500.00,
        15.00,
        515.00,
        'CANCELLED',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    ),
    (
        4,
        7,
        350.00,
        10.50,
        360.50,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '6 hours'
    ),
    (
        4,
        8,
        20.00,
        2.00,
        22.00,
        'PENDING',
        CURRENT_TIMESTAMP - INTERVAL '15 minutes'
    ),
    (
        5,
        9,
        800.00,
        24.00,
        824.00,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '2 hours'
    ),
    (
        5,
        10,
        120.50,
        3.62,
        124.12,
        'FAILED',
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    ),
    (
        6,
        11,
        450.00,
        13.50,
        463.50,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '3 days'
    ),
    (
        6,
        12,
        90.00,
        2.70,
        92.70,
        'CANCELLED',
        CURRENT_TIMESTAMP - INTERVAL '4 days'
    ),
    (
        7,
        13,
        600.00,
        18.00,
        618.00,
        'PENDING',
        CURRENT_TIMESTAMP - INTERVAL '5 hours'
    ),
    (
        7,
        13,
        30.00,
        2.00,
        32.00,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '1 month'
    ),
    (
        8,
        14,
        175.00,
        5.25,
        180.25,
        'PAID',
        CURRENT_TIMESTAMP - INTERVAL '1 month'
    ),
    (
        8,
        14,
        300.00,
        9.00,
        309.00,
        'CANCELLED',
        CURRENT_TIMESTAMP - INTERVAL '2 months'
    );