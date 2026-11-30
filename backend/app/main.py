from app.api.training_logs import router as training_logs_router
from app.api.workouts import router as workout_router
from app.api.exercises import router as exercise_router
from app.api.recommendations import router as recommendation_router
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from sqlalchemy import text

from app.database.session import engine

app = FastAPI(
    title="No Cap Fitness API",
    description="A personal fitness intelligence platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(exercise_router)
app.include_router(workout_router)
app.include_router(training_logs_router)
app.include_router(recommendation_router)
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
