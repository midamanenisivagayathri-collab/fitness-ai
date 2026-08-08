import asyncio
from app.database import engine, Base
from app.models.product import Product
from app.models.size_chart import SizeChart
from app.models.recommendation import Recommendation

async def reset_db():
    async with engine.begin() as conn:
        print("Dropping tables...")
        await conn.run_sync(Base.metadata.drop_all)
        print("Recreating tables...")
        await conn.run_sync(Base.metadata.create_all)
    print("Done!")

if __name__ == "__main__":
    asyncio.run(reset_db())
