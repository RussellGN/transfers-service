from psycopg import Connection
from psycopg.rows import DictRow, dict_row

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
