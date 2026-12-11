from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class TransferStatus(StrEnum):
    PENDING = "PENDING"
    PAID = "PAID"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class TransferCreate(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel)

    customer_id: int = Field(gt=0, strict=True)
    recipient_id: int = Field(gt=0, strict=True)
    amount: Decimal = Field(
        ge=Decimal("10.00"),
        le=Decimal("1000.00"),
        decimal_places=2,
        allow_inf_nan=False,
    )


class TransferResponse(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: int
    customer_id: int
    recipient_id: int
    amount: Decimal
    fee: Decimal
    total: Decimal
    status: TransferStatus
    created_at: datetime


class CustomerResponse(BaseModel):
    id: int
    name: str


class RecipientResponse(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: int
    customer_id: int
    name: str
