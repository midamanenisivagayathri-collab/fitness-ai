from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ProductBase(BaseModel):
    sku: str
    brand: str
    category: str
    fabric: str

class ProductCreate(ProductBase):
    image_path: Optional[str] = None

class ProductResponse(ProductBase):
    id: int
    image_path: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
