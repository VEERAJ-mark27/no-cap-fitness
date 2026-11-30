
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.feedback import Feedback
from app.models.workout_exercise import WorkoutExercise
from app.models.personal_response import PersonalResponse


def update_personal_response(
    db: Session,
    exercise_id: int
) -> PersonalResponse:
    """
    Recalculate the user's aggregate feedback for one exercise.
    Does not commit; the calling API controls the transaction.
    """

    averages = db.query(
        func.avg(Feedback.target_muscle_stimulus),
        func.avg(Feedback.form_confidence),
        func.avg(Feedback.effectiveness),
        func.count(Feedback.id)
    ).join(
        WorkoutExercise,
        Feedback.workout_exercise_id == WorkoutExercise.id
    ).filter(
        WorkoutExercise.exercise_id == exercise_id
    ).one()

    average_stimulus, average_form, average_effectiveness, count = averages

    response = db.query(PersonalResponse).filter(
        PersonalResponse.exercise_id == exercise_id
    ).first()

    if response is None:
        response = PersonalResponse(exercise_id=exercise_id)
        db.add(response)

    response.average_stimulus = average_stimulus
    response.average_form_confidence = average_form
    response.average_effectiveness = average_effectiveness
    response.sessions_count = count

    db.flush()

    return response
