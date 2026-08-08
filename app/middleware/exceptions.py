from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from app.utils.logger import logger
import sqlalchemy.exc

async def global_exception_handler(request: Request, exc: Exception):
    if isinstance(exc, HTTPException):
        # Allow standard HTTPExceptions to pass through with their own status code
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "message": exc.detail}
        )

    # Handle database connection errors specifically to avoid leaking credentials
    if isinstance(exc, sqlalchemy.exc.OperationalError) or "Connect call failed" in str(exc):
        logger.error(f"Database connection error: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=503,
            content={
                "success": False, 
                "message": "Database unavailable",
                "error_code": "DATABASE_CONNECTION_ERROR"
            }
        )

    logger.error(f"Global exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False, 
            "message": "An internal server error occurred", 
            "error_code": "INTERNAL_SERVER_ERROR"
        }
    )
