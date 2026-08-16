from fastapi import APIRouter, Depends
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func
from typing import Dict, Any
from app.database import get_db
from app.models.product import Product
from app.models.feedback import Feedback

router = APIRouter()

@router.get("/metrics/", include_in_schema=False)
@router.get("/metrics")
async def get_seller_metrics(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    # 1. Total SKUs uploaded by sellers
    result = await db.execute(select(func.count(Product.id)))
    total_skus = result.scalar()
    
    # 2. Fit feedback counts
    result = await db.execute(select(Feedback))
    feedbacks = result.scalars().all()
    
    fit_counts = {"fit": 0, "small": 0, "large": 0}
    total_reviews = len(feedbacks)
    
    for f in feedbacks:
        if f.fit_issue == "too_small":
            fit_counts["small"] += 1
        elif f.fit_issue == "too_large":
            fit_counts["large"] += 1
        else:
            fit_counts["fit"] += 1

    if total_reviews == 0:
        return {
            "accuracy": 0,
            "returns": 0,
            "total_skus": total_skus,
            "too_small": 0,
            "too_large": 0,
            "history_months": []
        }
        
    accuracy = (fit_counts["fit"] / total_reviews) * 100
    returns = ((fit_counts["small"] + fit_counts["large"]) / total_reviews) * 100
    
    return {
        "accuracy": round(accuracy, 1),
        "returns": round(returns, 1),
        "total_skus": total_skus,
        "too_small": fit_counts["small"],
        "too_large": fit_counts["large"],
        "history_months": []
    }
