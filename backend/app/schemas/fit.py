from pydantic import BaseModel
from typing import List

class SizeChartBase(BaseModel):
    size: str
    chest: float
    waist: float
    shoulder: float
    sleeve: float
    confidence: float

class SizeChartCreate(SizeChartBase):
    product_id: int

class SizeChartResponse(SizeChartBase):
    id: int
    product_id: int

    model_config = {"from_attributes": True}

class DynamicSizeChartResponse(BaseModel):
    product_id: int
    chart: List[SizeChartResponse]
