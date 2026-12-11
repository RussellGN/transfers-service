from typing import Annotated

from fastapi import APIRouter, HTTPException, Path

from app.database import DbConnection
from app.schemas import TransferResponse, TransferStatus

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
