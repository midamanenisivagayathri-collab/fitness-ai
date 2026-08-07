from fastapi import Request
from fastapi.responses import JSONResponse
from app.utils.logger import logger

async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": "An internal server error occurred", "error": str(exc)}
    )
