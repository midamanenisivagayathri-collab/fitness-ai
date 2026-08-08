import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.middleware.logging import LoggingMiddleware
from app.middleware.exceptions import global_exception_handler
from app.api import health, upload, fit, recommend, explain, validate, auth, brands, profile, seller, seller_products, buyer_products

app = FastAPI(title=settings.project_name)

# Mount static uploads directory for serving product images
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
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
app.include_router(brands.router)
app.include_router(profile.router)
app.include_router(seller.router, prefix="/seller", tags=["Seller"])
app.include_router(seller_products.router, prefix="/api/seller/products", tags=["Seller Products"])
app.include_router(buyer_products.router, prefix="/api/buyer/products", tags=["Buyer Products"])

@app.get("/")
def read_root():
    return {"status": "FitSense AI Backend is running!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.port, reload=True)
