from app.models.exercise import Exercise
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.services.recommendation_service import (
    get_ranked_recommendations,
    get_exercise_substitutions,
    analyze_workout_coverage
)
from app.database.session import get_db
from app.services.recommendation_service import (
    calculate_exercise_suitability
)
from app.schemas.recommendation import ExerciseSuitabilityResponse


router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)


@router.get(
    "/exercises/{exercise_id}/suitability",
    response_model=ExerciseSuitabilityResponse
)
def get_exercise_suitability(
    exercise_id: int,
    db: Session = Depends(get_db)
):
    result = calculate_exercise_suitability(
        db,
        exercise_id
    )

    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exercise not found"
        )

    return result


@router.get("/ranked")
def ranked_exercises(db: Session = Depends(get_db)):
    return {
        "recommendations": get_ranked_recommendations(db)
    }


@router.get("/exercises/{exercise_id}/substitutions")
def exercise_substitutions(
    exercise_id: int,
    db: Session = Depends(get_db)
):
    result = get_exercise_substitutions(db, exercise_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Exercise not found"
        )

    return {
        "original_exercise_id": exercise_id,
        "original_exercise_name": (
            db.query(Exercise.name)
            .filter(Exercise.id == exercise_id)
            .scalar()
        ),
        "substitutions": result
    }


@router.get("/workouts/{workout_id}/coverage")
def workout_coverage(
    workout_id: int,
    db: Session = Depends(get_db)
):
    result = analyze_workout_coverage(db, workout_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Workout not found"
        )

    return result
