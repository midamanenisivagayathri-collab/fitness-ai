from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
import os
import shutil
import uuid
from app.config import settings
from app.schemas.product import ProductCreate
from app.repositories.product_repository import ProductRepository
from app.dependencies import get_product_repo

router = APIRouter()

@router.post("/upload-product")
async def upload_product(
    sku: str = Form(...),
    brand: str = Form(...),
    category: str = Form(...),
    fabric: str = Form(...),
    images: UploadFile = File(...),
    product_repo: ProductRepository = Depends(get_product_repo)
):
    if not images.filename.lower().endswith(('.png', '.jpg', '.jpeg')):
         raise HTTPException(400, detail="Unsupported file type")
    
    file_ext = os.path.splitext(images.filename)[1]
    filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(settings.upload_dir, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(images.file, buffer)
        
    product = ProductCreate(
        sku=sku, brand=brand, category=category, fabric=fabric, image_path=file_path
    )
    db_product = await product_repo.create(product)
    
    return {"product_id": str(db_product.id)}
