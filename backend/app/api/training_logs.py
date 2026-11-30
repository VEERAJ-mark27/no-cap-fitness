from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.services.personal_response_service import update_personal_response
from app.database.session import get_db
from app.models.workout_exercise import WorkoutExercise
from app.models.performance import Performance
from app.models.feedback import Feedback
from app.models.personal_response import PersonalResponse
from app.schemas.personal_response import PersonalResponseSchema

from app.schemas.training_log import (
    PerformanceCreate,
    PerformanceResponse,
    FeedbackCreate,
    FeedbackResponse,
)


router = APIRouter(
    prefix="/workout-exercises",
    tags=["Training Logs"]
)


def get_workout_exercise_or_404(
    workout_exercise_id: int,
    db: Session
):
    workout_exercise = db.query(WorkoutExercise).filter(
        WorkoutExercise.id == workout_exercise_id
    ).first()

    if not workout_exercise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout exercise not found"
        )

    return workout_exercise


# ---------------- PERFORMANCE LOGGING ----------------

@router.post(
    "/{workout_exercise_id}/performance",
    response_model=PerformanceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_performance(
    workout_exercise_id: int,
    data: PerformanceCreate,
    db: Session = Depends(get_db)
):
    get_workout_exercise_or_404(workout_exercise_id, db)

    performance = Performance(
        workout_exercise_id=workout_exercise_id,
        set_number=data.set_number,
        weight=data.weight,
        reps=data.reps,
        rpe=data.rpe,
        rir=data.rir
    )

    try:
        db.add(performance)
        db.commit()
        db.refresh(performance)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This set number has already been recorded"
        )

    return performance


@router.get(
    "/{workout_exercise_id}/performance",
    response_model=list[PerformanceResponse]
)
def get_performance(
    workout_exercise_id: int,
    db: Session = Depends(get_db)
):
    get_workout_exercise_or_404(workout_exercise_id, db)

    return db.query(Performance).filter(
        Performance.workout_exercise_id == workout_exercise_id
    ).order_by(Performance.set_number.asc()).all()


# ---------------- POST-WORKOUT FEEDBACK ----------------

@router.post(
    "/{workout_exercise_id}/feedback",
    response_model=FeedbackResponse,
    status_code=status.HTTP_201_CREATED
)
def create_feedback(
    workout_exercise_id: int,
    data: FeedbackCreate,
    db: Session = Depends(get_db)
):
    workout_exercise = get_workout_exercise_or_404(
        workout_exercise_id, db
    )

    feedback = Feedback(
        workout_exercise_id=workout_exercise_id,
        target_muscle_stimulus=data.target_muscle_stimulus,
        form_confidence=data.form_confidence,
        difficulty=data.difficulty,
        effectiveness=data.effectiveness,
        discomfort=data.discomfort,
        comments=data.comments
    )

    try:
        db.add(feedback)

        # Make the new feedback available to the aggregation query.
        db.flush()

        # Recalculate aggregate for this exercise.
        update_personal_response(
            db,
            workout_exercise.exercise_id
        )

        # Save feedback and aggregate together.
        db.commit()
        db.refresh(feedback)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Feedback has already been submitted for this exercise session"
        )

    except Exception:
        db.rollback()
        raise

    return feedback


@router.get(
    "/{workout_exercise_id}/feedback",
    response_model=FeedbackResponse
)
def get_feedback(
    workout_exercise_id: int,
    db: Session = Depends(get_db)
):
    get_workout_exercise_or_404(workout_exercise_id, db)

    feedback = db.query(Feedback).filter(
        Feedback.workout_exercise_id == workout_exercise_id
    ).first()

    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found for this exercise session"
        )

    return feedback

@router.get(
    "/exercises/{exercise_id}/personal-response",
    response_model=PersonalResponseSchema
)
def get_personal_response(
    exercise_id: int,
    db: Session = Depends(get_db)
):
    response = db.query(PersonalResponse).filter(
        PersonalResponse.exercise_id == exercise_id
    ).first()

    if not response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No personal response data available for this exercise"
        )

    return response