from pydantic import BaseModel
from typing import List

class RecommendationRequest(BaseModel):
    product_id: int
    height: float
    weight: float
    chest: float
    waist: float

class RecommendationResponse(BaseModel):
    recommended_size: str
    confidence: float
    fit: str

class RecommendationDBBase(BaseModel):
    product_id: int
    height: float
    weight: float
    chest: float
    waist: float
    recommended_size: str
    confidence: float

class RecommendationDBCreate(RecommendationDBBase):
    pass

class RecommendationDBResponse(RecommendationDBBase):
    id: int

    model_config = {"from_attributes": True}

class ExplanationResponse(BaseModel):
    recommended_size: str
    confidence: float
    reason: List[str]

class ValidationResponse(BaseModel):
    status: str
    message: str
