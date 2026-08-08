from sqlalchemy import Column, Integer, String, DateTime, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=True)
    sku = Column(String, unique=True, index=True, nullable=False)
    brand = Column(String, index=True, nullable=True)
    category = Column(String, index=True, nullable=True)
    fabric = Column(String, nullable=True)
    stretch_percent = Column(Float, nullable=True)
    fit_type = Column(String, nullable=True)
    
    image_path = Column(String, nullable=True) # Will store CSV of paths or primary path
    tech_pack_path = Column(String, nullable=True)
    
    length_cm = Column(Float, nullable=True)
    quality = Column(String, nullable=True)
    
    garment_analysis = Column(String, nullable=True) # JSON string
    measurement_source = Column(String, nullable=True)
    measurement_status = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    size_charts = relationship("SizeChart", back_populates="product", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="product", cascade="all, delete-orphan")
