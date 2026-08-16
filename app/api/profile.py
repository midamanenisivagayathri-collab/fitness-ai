from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.user import User, UserProfile, UserTrustedBrand
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/profile", tags=["Profile"])

class TrustedBrandCreate(BaseModel):
    brand_name: str
    size_label: str

class ProfileUpdate(BaseModel):
    user_id: int
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hips_cm: Optional[float] = None
    cup_size: Optional[str] = None
    bra_size: Optional[str] = None
    body_shape: Optional[str] = None
    preferred_fit: Optional[str] = None
    trusted_brands: Optional[List[TrustedBrandCreate]] = None

@router.post("/", include_in_schema=False)
@router.post("")
async def update_profile(profile_in: ProfileUpdate, db: AsyncSession = Depends(get_db)):
    # Simple unauthenticated route for MVP (user_id passed in payload)
    # Ideally this would use current_user from auth
    result = await db.execute(select(User).filter(User.id == profile_in.user_id).options(selectinload(User.profile).selectinload(UserProfile.trusted_brands)))
    user = result.scalars().first()
    
    if not user:
        # Create a dummy user for MVP
        user = User(id=profile_in.user_id, email=f"dummy{profile_in.user_id}@example.com", hashed_password="dummy_hash")
        db.add(user)
        await db.flush()
        user_has_profile = False
    else:
        user_has_profile = user.profile is not None
        
    if not user_has_profile:
        new_profile = UserProfile(user_id=profile_in.user_id)
        db.add(new_profile)
        await db.flush()
        p = new_profile
    else:
        p = user.profile
    if profile_in.height_cm is not None: p.height_cm = profile_in.height_cm
    if profile_in.weight_kg is not None: p.weight_kg = profile_in.weight_kg
    if profile_in.chest_cm is not None: p.chest_cm = profile_in.chest_cm
    if profile_in.waist_cm is not None: p.waist_cm = profile_in.waist_cm
    if profile_in.hips_cm is not None: p.hips_cm = profile_in.hips_cm
    if profile_in.cup_size is not None: p.cup_size = profile_in.cup_size
    if profile_in.bra_size is not None: p.bra_size = profile_in.bra_size
    if profile_in.body_shape is not None: p.body_shape = profile_in.body_shape
    if profile_in.preferred_fit is not None: p.preferred_fit = profile_in.preferred_fit
    
    if profile_in.trusted_brands is not None:
        if user_has_profile:
            # Delete existing using a query to avoid lazy load issues
            from sqlalchemy import delete
            await db.execute(delete(UserTrustedBrand).where(UserTrustedBrand.user_profile_id == p.id))
            
        for tb_in in profile_in.trusted_brands:
            new_tb = UserTrustedBrand(
                user_profile_id=p.id,
                brand_name=tb_in.brand_name,
                size_label=tb_in.size_label
            )
            db.add(new_tb)
            
    await db.commit()
    return {"success": True, "message": "Profile updated successfully"}

@router.get("/{user_id}/", include_in_schema=False)
@router.get("/{user_id}")
async def get_profile(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(UserProfile).filter(UserProfile.user_id == user_id).options(selectinload(UserProfile.trusted_brands)))
    profile = result.scalars().first()
    if not profile:
        return {"success": False, "message": "Profile not found"}
        
    brands = [{"brand_name": b.brand_name, "size_label": b.size_label} for b in profile.trusted_brands]
    
    return {
        "success": True,
        "profile": {
            "height_cm": profile.height_cm,
            "weight_kg": profile.weight_kg,
            "chest_cm": profile.chest_cm,
            "waist_cm": profile.waist_cm,
            "body_shape": profile.body_shape,
            "preferred_fit": profile.preferred_fit,
            "trusted_brands": brands
        }
    }
