
from sqlalchemy.orm import Session

from app.models.exercise import Exercise
from app.models.feedback import Feedback
from app.models.workout_exercise import WorkoutExercise
from app.models.personal_response import PersonalResponse
from app.models.exercise_muscle import ExerciseMuscle
from app.models.muscle import Muscle
from app.models.workout import Workout


def calculate_exercise_suitability(db: Session, exercise_id: int):
    exercise = db.query(Exercise).filter(
        Exercise.id == exercise_id
    ).first()

    if exercise is None:
        return None

    response = db.query(PersonalResponse).filter(
        PersonalResponse.exercise_id == exercise_id
    ).first()

    if response is None or response.sessions_count == 0:
        return {
            "exercise_id": exercise.id,
            "exercise_name": exercise.name,
            "suitability_score": None,
            "average_stimulus": None,
            "average_form_confidence": None,
            "average_effectiveness": None,
            "sessions_count": 0,
            "confidence_level": "insufficient_data",
            "discomfort_reports": 0,
            "discomfort_warning": False,
            "explanation": "Not enough training feedback."
        }

    discomfort_count = db.query(Feedback).join(
        WorkoutExercise,
        Feedback.workout_exercise_id == WorkoutExercise.id
    ).filter(
        WorkoutExercise.exercise_id == exercise_id,
        Feedback.discomfort.is_(True)
    ).count()

    stimulus = float(response.average_stimulus)
    form = float(response.average_form_confidence)
    effectiveness = float(response.average_effectiveness)

    weighted_average = (
        stimulus * 0.35
        + form * 0.25
        + effectiveness * 0.40
    )

    score = round(weighted_average / 5 * 100, 2)

    if response.sessions_count < 3:
        confidence = "early"
    elif response.sessions_count < 6:
        confidence = "developing"
    else:
        confidence = "established"

    warning = discomfort_count > 0

    explanation = (
        f"{exercise.name} scored {score}/100 across "
        f"{response.sessions_count} sessions. "
        f"{discomfort_count} discomfort report(s)."
    )

    return {
        "exercise_id": exercise.id,
        "exercise_name": exercise.name,
        "suitability_score": score,
        "average_stimulus": stimulus,
        "average_form_confidence": form,
        "average_effectiveness": effectiveness,
        "sessions_count": response.sessions_count,
        "confidence_level": confidence,
        "discomfort_reports": discomfort_count,
        "discomfort_warning": warning,
        "explanation": explanation
    }


def get_ranked_recommendations(db: Session):
    responses = db.query(PersonalResponse).filter(
        PersonalResponse.sessions_count > 0
    ).all()

    results = []

    for response in responses:
        result = calculate_exercise_suitability(
            db, response.exercise_id
        )

        if result:
            results.append(result)

    results.sort(
        key=lambda item: (
            item["discomfort_warning"],
            -(item["suitability_score"] or 0)
        )
    )

    return results


def get_exercise_substitutions(
    db: Session,
    exercise_id: int
):
    original = db.query(Exercise).filter(
        Exercise.id == exercise_id
    ).first()

    if original is None:
        return None

    original_muscles = db.query(
        ExerciseMuscle, Muscle.name
    ).join(
        Muscle,
        ExerciseMuscle.muscle_id == Muscle.id
    ).filter(
        ExerciseMuscle.exercise_id == exercise_id
    ).all()

    target_weights = {
        muscle_name: (2 if link.role == "primary" else 1)
        for link, muscle_name in original_muscles
    }

    candidates = db.query(Exercise).filter(
        Exercise.id != exercise_id
    ).all()

    results = []

    for candidate in candidates:
        candidate_muscles = db.query(
            ExerciseMuscle, Muscle.name
        ).join(
            Muscle,
            ExerciseMuscle.muscle_id == Muscle.id
        ).filter(
            ExerciseMuscle.exercise_id == candidate.id
        ).all()

        candidate_weights = {
            muscle_name: (2 if link.role == "primary" else 1)
            for link, muscle_name in candidate_muscles
        }

        common = set(target_weights) & set(candidate_weights)

        muscle_score = sum(
            min(target_weights[name], candidate_weights[name])
            for name in common
        )

        equipment_match = (
            candidate.equipment == original.equipment
        )

        movement_match = (
            candidate.movement_pattern == original.movement_pattern
        )

        total_score = (
            muscle_score
            + (2 if equipment_match else 0)
            + (2 if movement_match else 0)
        )

        results.append({
            "exercise_id": candidate.id,
            "exercise_name": candidate.name,
            "equipment": candidate.equipment,
            "movement_pattern": candidate.movement_pattern,
            "shared_muscles": sorted(common),
            "muscle_match_score": muscle_score,
            "equipment_match": equipment_match,
            "movement_match": movement_match,
            "match_score": total_score
        })

    results.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )

    return results[:5]


def analyze_workout_coverage(db: Session, workout_id: int):
    workout = db.query(Workout).filter(
        Workout.id == workout_id
    ).first()

    if workout is None:
        return None

    workout_exercises = db.query(WorkoutExercise).filter(
        WorkoutExercise.workout_id == workout_id
    ).all()

    exercise_ids = [
        item.exercise_id for item in workout_exercises
    ]

    muscle_rows = db.query(
        ExerciseMuscle, Muscle.name, Exercise.name
    ).join(
        Muscle,
        ExerciseMuscle.muscle_id == Muscle.id
    ).join(
        Exercise,
        ExerciseMuscle.exercise_id == Exercise.id
    ).filter(
        ExerciseMuscle.exercise_id.in_(exercise_ids)
    ).all() if exercise_ids else []

    coverage = {}

    for link, muscle_name, exercise_name in muscle_rows:
        if muscle_name not in coverage:
            coverage[muscle_name] = {
                "muscle": muscle_name,
                "primary_count": 0,
                "secondary_count": 0,
                "exercises": []
            }

        if link.role == "primary":
            coverage[muscle_name]["primary_count"] += 1
        else:
            coverage[muscle_name]["secondary_count"] += 1

        coverage[muscle_name]["exercises"].append(exercise_name)

    coverage_list = sorted(
        coverage.values(),
        key=lambda item: (
            -item["primary_count"],
            -item["secondary_count"],
            item["muscle"]
        )
    )

    redundancies = []

    for index, first in enumerate(workout_exercises):
        for second in workout_exercises[index + 1:]:
            first_primary = {
                name for link, name in db.query(
                    ExerciseMuscle, Muscle.name
                ).join(
                    Muscle,
                    ExerciseMuscle.muscle_id == Muscle.id
                ).filter(
                    ExerciseMuscle.exercise_id == first.exercise_id,
                    ExerciseMuscle.role == "primary"
                ).all()
            }

            second_primary = {
                name for link, name in db.query(
                    ExerciseMuscle, Muscle.name
                ).join(
                    Muscle,
                    ExerciseMuscle.muscle_id == Muscle.id
                ).filter(
                    ExerciseMuscle.exercise_id == second.exercise_id,
                    ExerciseMuscle.role == "primary"
                ).all()
            }

            shared = sorted(first_primary & second_primary)

            if shared:
                redundancies.append({
                    "exercise_1": first.exercise.name,
                    "exercise_2": second.exercise.name,
                    "shared_primary_muscles": shared
                })

    return {
        "workout_id": workout_id,
        "exercise_count": len(workout_exercises),
        "muscle_coverage": coverage_list,
        "redundancy_pairs": redundancies
    }
