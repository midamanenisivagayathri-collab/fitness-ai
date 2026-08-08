from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any, Optional
from app.database import get_db
from app.models.product import Product

router = APIRouter()

@router.get("/")
async def get_buyer_products(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).options(selectinload(Product.size_charts)))
    products = result.scalars().all()
    
    response = []
    for p in products:
        # Only show products that have a name and size charts
        has_size_charts = bool(p.size_charts and len(p.size_charts) > 0)
        
        if has_size_charts:
            response.append({
                "id": p.id,
                "name": p.name or "Unnamed Product",
                "brand": p.brand or "Unknown Brand",
                "category": p.category or "Apparel",
                "image_path": p.image_path,
                "price": 45.00 # Placeholder for MVP
            })
        
    return response

@router.get("/{product_id}")
async def get_buyer_product_details(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id).options(selectinload(Product.size_charts)))
    p = result.scalars().first()
    
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    return {
        "id": p.id,
        "name": p.name or "Unnamed Product",
        "brand": p.brand or "Unknown Brand",
        "category": p.category,
        "fabric": p.fabric,
        "image_path": p.image_path,
        "price": 45.00, # Placeholder for MVP
        "available_sizes": [sc.size for sc in p.size_charts] if p.size_charts else []
    }

@router.post("/feedback")
async def submit_feedback(feedback_in: dict, db: AsyncSession = Depends(get_db)):
    from app.models.feedback import Feedback
    
    # We parse manually for flexibility with the frontend schema
    new_fb = Feedback(
        user_id=feedback_in.get('user_id', 1),
        product_id=feedback_in.get('product_id'),
        purchased_size=feedback_in.get('purchased_size'),
        feedback=feedback_in.get('feedback'),
        fit_issue=feedback_in.get('fit_issue'),
        returned=feedback_in.get('returned', False)
    )
    db.add(new_fb)
    await db.commit()
    return {"success": True, "message": "Feedback recorded successfully."}
