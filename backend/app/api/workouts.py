
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_db
from app.models.workout import Workout
from app.models.workout_exercise import WorkoutExercise
from app.models.exercise import Exercise
from app.models.performance import Performance
from app.models.feedback import Feedback
from app.schemas.workout import WorkoutCreate, WorkoutResponse

router = APIRouter(prefix="/workouts", tags=["Workouts"])


@router.post(
    "/",
    response_model=WorkoutResponse,
    status_code=status.HTTP_201_CREATED
)
def create_workout(data: WorkoutCreate, db: Session = Depends(get_db)):
    exercise_ids = [item.exercise_id for item in data.exercises]

    if len(exercise_ids) != len(set(exercise_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate exercises are not allowed in this workout"
        )

    existing_ids = {
        row[0]
        for row in db.query(Exercise.id)
        .filter(Exercise.id.in_(exercise_ids))
        .all()
    }

    missing_ids = set(exercise_ids) - existing_ids

    if missing_ids:
        raise HTTPException(
            status_code=404,
            detail=f"Exercises not found: {sorted(missing_ids)}"
        )

    workout = Workout(
        date=data.date,
        muscle_group=data.muscle_group,
        notes=data.notes,
        exercises=[
            WorkoutExercise(
                exercise_id=item.exercise_id,
                sequence=item.sequence,
                planned_sets=item.planned_sets
            )
            for item in data.exercises
        ]
    )

    try:
        db.add(workout)
        db.commit()
        db.refresh(workout)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create workout"
        )

    return (
        db.query(Workout)
        .options(selectinload(Workout.exercises))
        .filter(Workout.id == workout.id)
        .first()
    )


@router.get("/", response_model=list[WorkoutResponse])
def get_workouts(db: Session = Depends(get_db)):
    return (
        db.query(Workout)
        .options(selectinload(Workout.exercises))
        .order_by(Workout.date.desc())
        .all()
    )


@router.get("/{workout_id}", response_model=WorkoutResponse)
def get_workout(workout_id: int, db: Session = Depends(get_db)):
    workout = (
        db.query(Workout)
        .options(selectinload(Workout.exercises))
        .filter(Workout.id == workout_id)
        .first()
    )

    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")

    return workout


@router.delete(
    "/{workout_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_workout(workout_id: int, db: Session = Depends(get_db)):
    workout = db.query(Workout).filter(
        Workout.id == workout_id
    ).first()

    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")

    try:
        workout_exercise_ids = [
            row[0]
            for row in db.query(WorkoutExercise.id)
            .filter(WorkoutExercise.workout_id == workout_id)
            .all()
        ]

        if workout_exercise_ids:
            db.query(Performance).filter(
                Performance.workout_exercise_id.in_(workout_exercise_ids)
            ).delete(synchronize_session=False)

            db.query(Feedback).filter(
                Feedback.workout_exercise_id.in_(workout_exercise_ids)
            ).delete(synchronize_session=False)

        db.delete(workout)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete workout and its associated records"
        )
