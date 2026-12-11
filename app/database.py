from collections.abc import Generator
from typing import Annotated

from psycopg import Connection
from psycopg.rows import DictRow, dict_row
from fastapi import Depends

from app.config import settings


def get_connection() -> Connection[DictRow]:
    return Connection[DictRow].connect(
        host=settings.db_host,
        port=settings.db_port,
        dbname=settings.db_name,
        user=settings.db_user,
        password=settings.db_password,
        row_factory=dict_row,
    )


def get_db() -> Generator[Connection[DictRow], None, None]:
    with get_connection() as conn:
        yield conn


DbConnection = Annotated[Connection[DictRow], Depends(get_db)]
