import pytest
from psycopg import Connection
from psycopg.rows import DictRow, dict_row

from app.config import settings
from app.database import get_db
from main import app


@pytest.fixture(autouse=True)
def test_db():
    with Connection[DictRow].connect(
        host=settings.db_host,
        port=settings.db_port,
        dbname="transfers_test",
        user=settings.db_user,
        password=settings.db_password,
        row_factory=dict_row,
    ) as conn:

        def override_get_db():
            yield conn

        app.dependency_overrides[get_db] = override_get_db

        try:
            yield conn
        finally:
            app.dependency_overrides.pop(get_db, None)
            conn.rollback()
