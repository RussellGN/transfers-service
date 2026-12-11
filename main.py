from fastapi import FastAPI, HTTPException
from psycopg import OperationalError

from app.database import get_connection

app = FastAPI(title="Transfers Service")


@app.get("/health")
def health():
    try:
        with get_connection() as conn:
            conn.execute("SELECT 1")
    except OperationalError:
        raise HTTPException(status_code=503, detail="Database unavailable")

    return {"status": "ok"}
