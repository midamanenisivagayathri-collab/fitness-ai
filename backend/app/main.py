from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.middleware.logging import LoggingMiddleware
from app.middleware.exceptions import global_exception_handler
from app.api import health, upload, fit, recommend, explain, validate, auth

app = FastAPI(title=settings.project_name)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(LoggingMiddleware)

# Exception handler
app.add_exception_handler(Exception, global_exception_handler)

# Routers
app.include_router(auth.router)
app.include_router(health.router)
app.include_router(upload.router)
app.include_router(fit.router)
app.include_router(recommend.router)
app.include_router(explain.router)
app.include_router(validate.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.port, reload=True)
