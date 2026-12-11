from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from psycopg import OperationalError

from app.database import get_connection
from app.transfers import router as transfers_router
from app.customers import router as customers_router

app = FastAPI(title="Transfers Service")
app.include_router(transfers_router)
app.include_router(customers_router)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=400,
        content={"detail": exc.errors()[0]["msg"]},
    )


@app.get("/health")
def health():
    try:
        with get_connection() as conn:
            conn.execute("SELECT 1")
    except OperationalError:
        raise HTTPException(status_code=503, detail="Database unavailable")

    return {"status": "ok"}
