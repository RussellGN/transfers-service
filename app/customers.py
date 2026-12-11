from typing import Annotated

from fastapi import APIRouter, HTTPException, Path

from app.database import DbConnection
from app.schemas import (
    TransferResponse,
    TransferStatus,
    CustomerResponse,
    RecipientResponse,
)

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("/{id}/transfers", response_model=list[TransferResponse])
def list_customer_transfers(
    id: Annotated[int, Path(gt=0)],
    db: DbConnection,
    status: TransferStatus | None = None,
):
    customer = db.execute(
        "SELECT id FROM customers WHERE id = %s",
        (id,),
    ).fetchone()

    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")

    if status is not None:
        return db.execute(
            """
            SELECT * FROM transfers
            WHERE customer_id = %s AND status = %s
            ORDER BY created_at DESC, id DESC
            """,
            (id, status.value),
        ).fetchall()

    return db.execute(
        """
        SELECT * FROM transfers
        WHERE customer_id = %s
        ORDER BY created_at DESC, id DESC
        """,
        (id,),
    ).fetchall()


@router.get("", response_model=list[CustomerResponse])
def list_customers(db: DbConnection):
    return db.execute(
        "SELECT id, name FROM customers ORDER BY name ASC, id ASC"
    ).fetchall()


@router.get("/{id}/recipients", response_model=list[RecipientResponse])
def list_customer_recipients(
    id: Annotated[int, Path(gt=0)],
    db: DbConnection,
):
    customer = db.execute(
        "SELECT id FROM customers WHERE id = %s",
        (id,),
    ).fetchone()

    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")

    return db.execute(
        """
        SELECT id, customer_id, name FROM recipients
        WHERE customer_id = %s
        ORDER BY name ASC, id ASC
        """,
        (id,),
    ).fetchall()
