# FitSense AI Backend

Dynamic Size & Fit Chart Generator for apparel sellers.

## Tech Stack
- **Framework:** FastAPI (Python 3.12)
- **Database:** PostgreSQL (asyncpg), SQLAlchemy ORM, Alembic
- **Validation:** Pydantic v2
- **AI Core (Mocked for MVP):** PyTorch, OpenCV
- **Authentication:** JWT, OAuth2 Password Flow

## Project Structure
- `app/api/`: REST endpoints
- `app/services/`: AI Agents & Core Business Logic
- `app/repositories/`: Database abstraction layer
- `app/models/`: SQLAlchemy ORM definitions
- `app/schemas/`: Pydantic validation schemas
- `app/core/`: Security and shared core modules

## Running Locally

1. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and fill in the database URL.

3. Run the development server:
   ```bash
   uvicorn app.main:app --reload
   ```

4. View API Documentation at `http://127.0.0.1:8000/docs`.

## Railway Deployment
This project is configured for Railway deployment via Docker.
The `railway.json` file dictates the build and deploy commands. Ensure your Railway project has a PostgreSQL database provisioned and the `DATABASE_URL` is set in the environment variables.
