import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


@pytest.mark.parametrize(
    "amount, expected_fee, expected_total",
    [
        ("100.00", "3.00", "103.00"),
        ("10.00", "2.00", "12.00"),
        ("1000.00", "30.00", "1030.00"),
        ("50.00", "2.00", "52.00"),
        ("100.50", "3.02", "103.52"),
    ],
)
def test_create_transfer(amount, expected_fee, expected_total):
    response = client.post(
        "/transfers",
        json={
            "customerId": 1,
            "recipientId": 1,
            "amount": amount,
        },
    )

    assert response.status_code == 201

    transfer = response.json()

    assert transfer["id"] > 0
    assert transfer["customerId"] == 1
    assert transfer["recipientId"] == 1
    assert transfer["amount"] == amount
    assert transfer["fee"] == expected_fee
    assert transfer["total"] == expected_total
    assert transfer["status"] == "PENDING"
    assert "createdAt" in transfer


@pytest.mark.parametrize(
    "amount",
    [
        "9.99",
        "1000.01",
        "0.00",
        "-100.00",
        "10.001",
        "abc",
        "",
        "NaN",
        "Infinity",
        None,
    ],
)
def test_create_transfer_invalid_amount(amount):
    response = client.post(
        "/transfers",
        json={
            "customerId": 1,
            "recipientId": 1,
            "amount": amount,
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"]


@pytest.mark.parametrize(
    "customer_id, recipient_id",
    [
        (999999, 1),  # Nonexistent customer
        (1, 999999),  # Nonexistent recipient
        (1, 3),  # Recipient belongs to another customer
        (10, 1),  # Customer has no recipients
    ],
)
def test_create_transfer_invalid_relationship(customer_id, recipient_id):
    response = client.post(
        "/transfers",
        json={
            "customerId": customer_id,
            "recipientId": recipient_id,
            "amount": "100.00",
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"]


@pytest.mark.parametrize("field", ["customerId", "recipientId"])
@pytest.mark.parametrize("value", [0, -1, 1.5, "abc", None, True])
def test_create_transfer_invalid_identifier(field, value):
    payload = {
        "customerId": 1,
        "recipientId": 1,
        "amount": "100.00",
    }

    payload[field] = value

    response = client.post("/transfers", json=payload)

    assert response.status_code == 400
    assert response.json()["detail"]


@pytest.mark.parametrize("field", ["customerId", "recipientId", "amount"])
def test_create_transfer_missing_field(field):
    payload = {
        "customerId": 1,
        "recipientId": 1,
        "amount": "100.00",
    }

    del payload[field]

    response = client.post("/transfers", json=payload)

    assert response.status_code == 400
    assert response.json()["detail"]


def test_create_transfer_malformed_json():
    response = client.post(
        "/transfers",
        content="{",
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 400
    assert response.json()["detail"]


def test_create_transfer_missing_body():
    response = client.post("/transfers")

    assert response.status_code == 400
    assert response.json()["detail"]


def test_get_transfer():
    response = client.get("/transfers/1")

    assert response.status_code == 200

    transfer = response.json()

    assert transfer["id"] == 1
    assert transfer["customerId"] == 1
    assert transfer["recipientId"] == 1
    assert transfer["amount"] == "100.00"
    assert transfer["fee"] == "3.00"
    assert transfer["total"] == "103.00"
    assert transfer["status"] == "PAID"
    assert "createdAt" in transfer


def test_get_transfer_not_found():
    response = client.get("/transfers/999999")

    assert response.status_code == 404
    assert response.json()["detail"]


@pytest.mark.parametrize("transfer_id", ["abc", "1.5", "0", "-1"])
def test_get_transfer_invalid_identifier(transfer_id):
    response = client.get(f"/transfers/{transfer_id}")

    assert response.status_code == 400
    assert response.json()["detail"]


@pytest.mark.parametrize("transfer_id", [2, 3, 7])
def test_cancel_pending_transfer(transfer_id):
    response = client.patch(f"/transfers/{transfer_id}/cancel")

    assert response.status_code == 200
    assert response.json()["id"] == transfer_id
    assert response.json()["status"] == "CANCELLED"


@pytest.mark.parametrize("transfer_id", [1, 4, 10])
def test_cancel_non_pending_transfer(transfer_id):
    response = client.patch(f"/transfers/{transfer_id}/cancel")

    assert response.status_code == 409
    assert response.json()["detail"]


def test_cancel_already_cancelled_transfer():
    response = client.patch("/transfers/2/cancel")
    assert response.status_code == 200

    response = client.patch("/transfers/2/cancel")
    assert response.status_code == 409


def test_cancel_transfer_not_found():
    response = client.patch("/transfers/999999/cancel")

    assert response.status_code == 404
    assert response.json()["detail"]


@pytest.mark.parametrize("transfer_id", ["abc", "1.5", "0", "-1"])
def test_cancel_transfer_invalid_identifier(transfer_id):
    response = client.patch(f"/transfers/{transfer_id}/cancel")

    assert response.status_code == 400
    assert response.json()["detail"]
