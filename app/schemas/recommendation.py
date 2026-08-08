from pydantic import BaseModel
from typing import List

class RecommendationRequest(BaseModel):
    product_id: int
    user_id: int = 1
    height: float
    weight: float
    chest: float
    waist: float

class RecommendationResponse(BaseModel):
    recommended_size: str
    confidence: float
    fit: str
    explanation: List[str] = []
    size_chart: List[dict] = []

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

class FeedbackCreate(BaseModel):
    recommendation_id: int = None
    user_id: int = 1
    product_id: int
    purchased_size: str
    feedback: str # e.g. "perfect", "too_small", "too_large"
    fit_issue: str = None
    returned: bool = False
