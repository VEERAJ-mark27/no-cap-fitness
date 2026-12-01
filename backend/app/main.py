from app.api.knowledge_library import router as knowledge_router
from app.models import knowledge_resource
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.training_logs import router as training_logs_router
from app.api.workouts import router as workout_router
from app.api.exercises import router as exercise_router
from app.api.recommendations import router as recommendation_router

from app.database.session import engine
from app.database.base import Base

# Import every model so SQLAlchemy registers all tables.
from app.models import exercise
from app.models import muscle
from app.models import exercise_muscle
from app.models import workout
from app.models import workout_exercise
from app.models import performance
from app.models import feedback
from app.models import personal_response

from app.services.seed_catalogue import seed_catalogue


app = FastAPI(
    title="No Cap Fitness API",
    description="A personal fitness intelligence platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://no-cap-fitness.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def initialize_database():
    # Create missing tables in Neon.
    Base.metadata.create_all(bind=engine)

    # Insert the exercise and muscle catalogue.
    seed_catalogue()


app.include_router(exercise_router)
app.include_router(workout_router)
app.include_router(training_logs_router)
app.include_router(recommendation_router)
app.include_router(knowledge_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to No Cap Fitness API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected"
        }

    except Exception:
        return {
            "status": "unhealthy",
            "database": "disconnected"
        }
