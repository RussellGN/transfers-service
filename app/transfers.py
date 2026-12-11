from typing import Annotated

from fastapi import APIRouter, HTTPException, Path

from app.database import DbConnection
from app.fees import calculate_fee
from app.schemas import TransferCreate, TransferResponse

router = APIRouter(prefix="/transfers", tags=["Transfers"])


@router.post("", status_code=201, response_model=TransferResponse)
def create_transfer(payload: TransferCreate, db: DbConnection):
    customer = db.execute(
        "SELECT id FROM customers WHERE id = %s",
        (payload.customer_id,),
    ).fetchone()

    if customer is None:
        raise HTTPException(status_code=400, detail="Customer not found")

    recipient = db.execute(
        """
        SELECT id FROM recipients
        WHERE id = %s AND customer_id = %s
        """,
        (payload.recipient_id, payload.customer_id),
    ).fetchone()

    if recipient is None:
        raise HTTPException(
            status_code=400,
            detail="Recipient does not belong to the customer",
        )

    fee = calculate_fee(payload.amount)
    total = payload.amount + fee

    return db.execute(
        """
        INSERT INTO transfers (customer_id, recipient_id, amount, fee, total)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING *
        """,
        (payload.customer_id, payload.recipient_id, payload.amount, fee, total),
    ).fetchone()


@router.get("/{id}", response_model=TransferResponse)
def get_transfer(id: Annotated[int, Path(gt=0)], db: DbConnection):
    transfer = db.execute(
        "SELECT * FROM transfers WHERE id = %s",
        (id,),
    ).fetchone()

    if transfer is None:
        raise HTTPException(status_code=404, detail="Transfer not found")

    return transfer


@router.patch("/{id}/cancel", response_model=TransferResponse)
def cancel_transfer(id: Annotated[int, Path(gt=0)], db: DbConnection):
    transfer = db.execute(
        """
        UPDATE transfers
        SET status = 'CANCELLED'
        WHERE id = %s AND status = 'PENDING'
        RETURNING *
        """,
        (id,),
    ).fetchone()

    if transfer is not None:
        return transfer

    existing = db.execute(
        "SELECT id FROM transfers WHERE id = %s",
        (id,),
    ).fetchone()

    if existing is None:
        raise HTTPException(status_code=404, detail="Transfer not found")

    raise HTTPException(
        status_code=409,
        detail="Only pending transfers can be cancelled",
    )
