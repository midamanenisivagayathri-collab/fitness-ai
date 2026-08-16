import os
import json
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.future import select

from app.config import settings
from app.database import engine, Base, AsyncSessionLocal
# Explicitly import all models so SQLAlchemy metadata & mapper registry are fully initialized
import app.models
from app.models.product import Product
from app.models.size_chart import SizeChart
from app.models.recommendation import Recommendation
from app.models.feedback import Feedback
from app.models.user import User, UserProfile, UserTrustedBrand

from app.middleware.logging import LoggingMiddleware
from app.middleware.exceptions import global_exception_handler
from app.api import health, upload, fit, recommend, explain, validate, auth, brands, profile, seller, seller_products, buyer_products

logger = logging.getLogger("fitsense_ai")

async def init_and_migrate_db():
    """Ensure all tables and columns exist, and seed initial demo data if empty."""
    try:
        async with engine.begin() as conn:
            # 1. Create any missing tables
            await conn.run_sync(Base.metadata.create_all)
            
            # 2. Check and add missing columns dynamically
            db_url = settings.async_database_url.lower()
            if "sqlite" in db_url:
                # Check products table columns
                result = await conn.execute(text("PRAGMA table_info(products);"))
                existing_cols = {row[1] for row in result.fetchall()}
                
                needed_cols = {
                    "name": "VARCHAR",
                    "stretch_percent": "FLOAT",
                    "fit_type": "VARCHAR",
                    "tech_pack_path": "VARCHAR",
                    "garment_analysis": "VARCHAR",
                    "measurement_source": "VARCHAR",
                    "measurement_status": "VARCHAR"
                }
                for col_name, col_type in needed_cols.items():
                    if col_name not in existing_cols:
                        logger.info(f"Adding missing column '{col_name}' to 'products' table...")
                        await conn.execute(text(f"ALTER TABLE products ADD COLUMN {col_name} {col_type};"))

                # Check user_profiles table columns
                result = await conn.execute(text("PRAGMA table_info(user_profiles);"))
                up_cols = {row[1] for row in result.fetchall()}
                if "chest_cm" not in up_cols:
                    await conn.execute(text("ALTER TABLE user_profiles ADD COLUMN chest_cm FLOAT;"))
                if "waist_cm" not in up_cols:
                    await conn.execute(text("ALTER TABLE user_profiles ADD COLUMN waist_cm FLOAT;"))
            elif "postgres" in db_url:
                try:
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS name VARCHAR;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS stretch_percent FLOAT;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS fit_type VARCHAR;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS tech_pack_path VARCHAR;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS garment_analysis VARCHAR;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS measurement_source VARCHAR;"))
                    await conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS measurement_status VARCHAR;"))
                    await conn.execute(text("ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS chest_cm FLOAT;"))
                    await conn.execute(text("ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS waist_cm FLOAT;"))
                except Exception as pg_err:
                    logger.warning(f"Postgres column migration note: {pg_err}")
                    
        # 3. Seed demo products and initial user if database is completely empty
        async with AsyncSessionLocal() as session:
            prod_result = await session.execute(select(Product))
            existing_products = prod_result.scalars().all()
            
            if not existing_products:
                logger.info("Database is empty. Seeding initial demo products and size charts...")
                demo_items = [
                    {
                        "name": "Essential Organic Cotton Crewneck",
                        "sku": "FS-TEE-0101",
                        "brand": "ModCloth",
                        "category": "T-Shirt",
                        "fabric": "100% Organic Cotton",
                        "stretch_percent": 5.0,
                        "fit_type": "Regular",
                        "image_path": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
                        "charts": [
                            {"size": "S", "chest": 92.0, "waist": 76.0, "shoulder": 42.0, "sleeve": 21.0, "confidence": 0.96},
                            {"size": "M", "chest": 98.0, "waist": 82.0, "shoulder": 44.0, "sleeve": 22.0, "confidence": 0.98},
                            {"size": "L", "chest": 104.0, "waist": 88.0, "shoulder": 46.0, "sleeve": 23.0, "confidence": 0.95},
                            {"size": "XL", "chest": 110.0, "waist": 94.0, "shoulder": 48.0, "sleeve": 24.0, "confidence": 0.92}
                        ]
                    },
                    {
                        "name": "Everyday Tailored Oxford Button-Down",
                        "sku": "FS-SHT-0202",
                        "brand": "Rent the Runway",
                        "category": "Shirts",
                        "fabric": "98% Cotton, 2% Elastane",
                        "stretch_percent": 8.0,
                        "fit_type": "Slim",
                        "image_path": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
                        "charts": [
                            {"size": "S", "chest": 90.0, "waist": 74.0, "shoulder": 41.0, "sleeve": 62.0, "confidence": 0.95},
                            {"size": "M", "chest": 96.0, "waist": 80.0, "shoulder": 43.0, "sleeve": 63.5, "confidence": 0.97},
                            {"size": "L", "chest": 102.0, "waist": 86.0, "shoulder": 45.0, "sleeve": 65.0, "confidence": 0.94},
                            {"size": "XL", "chest": 108.0, "waist": 92.0, "shoulder": 47.0, "sleeve": 66.5, "confidence": 0.91}
                        ]
                    },
                    {
                        "name": "Athletic Pro Tech Fleece Hoodie",
                        "sku": "FS-HOD-0303",
                        "brand": "ModCloth",
                        "category": "Hoodie",
                        "fabric": "70% Cotton, 30% Polyester",
                        "stretch_percent": 12.0,
                        "fit_type": "Relaxed",
                        "image_path": "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
                        "charts": [
                            {"size": "S", "chest": 96.0, "waist": 80.0, "shoulder": 44.0, "sleeve": 63.0, "confidence": 0.94},
                            {"size": "M", "chest": 102.0, "waist": 86.0, "shoulder": 46.0, "sleeve": 64.5, "confidence": 0.96},
                            {"size": "L", "chest": 108.0, "waist": 92.0, "shoulder": 48.0, "sleeve": 66.0, "confidence": 0.95},
                            {"size": "XL", "chest": 114.0, "waist": 98.0, "shoulder": 50.0, "sleeve": 67.5, "confidence": 0.93}
                        ]
                    }
                ]
                
                for item in demo_items:
                    p = Product(
                        name=item["name"],
                        sku=item["sku"],
                        brand=item["brand"],
                        category=item["category"],
                        fabric=item["fabric"],
                        stretch_percent=item["stretch_percent"],
                        fit_type=item["fit_type"],
                        image_path=item["image_path"],
                        measurement_source="verified_spec",
                        measurement_status="ready"
                    )
                    session.add(p)
                    await session.flush()
                    
                    for chart in item["charts"]:
                        sc = SizeChart(
                            product_id=p.id,
                            size=chart["size"],
                            chest=chart["chest"],
                            waist=chart["waist"],
                            shoulder=chart["shoulder"],
                            sleeve=chart["sleeve"],
                            confidence=chart["confidence"]
                        )
                        session.add(sc)
                        
                await session.commit()
                logger.info("Seeding completed successfully.")

            # Seed default demo user and profile if not existing
            user_result = await session.execute(select(User).filter(User.id == 1))
            user_1 = user_result.scalars().first()
            if not user_1:
                u = User(id=1, email="demo@fitsense.ai", hashed_password="demo_hashed_password", role="buyer")
                session.add(u)
                await session.flush()
                prof = UserProfile(
                    user_id=1,
                    height_cm=175.0,
                    weight_kg=72.0,
                    chest_cm=98.0,
                    waist_cm=82.0,
                    hips_cm=96.0,
                    body_shape="Athletic (V-Shape)",
                    preferred_fit="Regular"
                )
                session.add(prof)
                await session.flush()
                tb = UserTrustedBrand(
                    user_profile_id=prof.id,
                    brand_name="ModCloth",
                    size_label="M"
                )
                session.add(tb)
                await session.commit()
                logger.info("Demo user profile (ID: 1) created.")
                
    except Exception as e:
        logger.error(f"Error during DB initialization/migration: {e}", exc_info=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting FitSense AI Backend...")
    await init_and_migrate_db()
    yield
    logger.info("Shutting down FitSense AI Backend.")


app = FastAPI(
    title=settings.project_name,
    lifespan=lifespan
)

# Mount static uploads directory for serving product images
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# Middleware: CORS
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

