import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_list_customer_transfers():
    response = client.get("/customers/1/transfers")

    assert response.status_code == 200

    transfers = response.json()

    assert len(transfers) == 4
    assert all(t["customerId"] == 1 for t in transfers)
    assert [t["id"] for t in transfers] == [1, 2, 3, 4]


@pytest.mark.parametrize(
    "status, expected_count",
    [
        ("PENDING", 2),
        ("PAID", 1),
        ("FAILED", 1),
        ("CANCELLED", 0),
    ],
)
def test_list_customer_transfers_by_status(status, expected_count):
    response = client.get(
        "/customers/1/transfers",
        params={"status": status},
    )

    assert response.status_code == 200

    transfers = response.json()

    assert len(transfers) == expected_count
    assert all(t["status"] == status for t in transfers)
    assert all(t["customerId"] == 1 for t in transfers)


@pytest.mark.parametrize("status", ["INVALID", "pending", ""])
def test_list_customer_transfers_invalid_status(status):
    response = client.get(
        "/customers/1/transfers",
        params={"status": status},
    )

    assert response.status_code == 400
    assert response.json()["detail"]


@pytest.mark.parametrize("customer_id", [9, 10])
def test_list_customer_transfers_empty(customer_id):
    response = client.get(f"/customers/{customer_id}/transfers")

    assert response.status_code == 200
    assert response.json() == []


def test_list_customer_transfers_customer_not_found():
    response = client.get("/customers/999999/transfers")

    assert response.status_code == 404
    assert response.json()["detail"]


@pytest.mark.parametrize("customer_id", ["abc", "1.5", "0", "-1"])
def test_list_customer_transfers_invalid_identifier(customer_id):
    response = client.get(f"/customers/{customer_id}/transfers")

    assert response.status_code == 400
    assert response.json()["detail"]


def test_list_customers():
    response = client.get("/customers")

    assert response.status_code == 200

    customers = response.json()

    assert len(customers) == 10
    assert all(c["id"] > 0 for c in customers)
    assert all(c["name"] for c in customers)
