
from app.database.session import SessionLocal
from app.models.exercise import Exercise
from app.models.muscle import Muscle
from app.models.exercise_muscle import ExerciseMuscle


# Muscle catalogue
MUSCLES = [
    "Chest",
    "Front Delts",
    "Side Delts",
    "Rear Delts",
    "Triceps",
    "Biceps",
    "Forearms",
    "Lats",
    "Upper Back",
    "Traps",
    "Lower Back",
    "Quadriceps",
    "Hamstrings",
    "Glutes",
    "Calves",
    "Abdominals",
]


# Exercise catalogue:
# name, equipment, movement_pattern, difficulty,
# primary muscles, secondary muscles

EXERCISES = [
    (
        "Barbell Bench Press", "Barbell", "Horizontal Push", "Intermediate",
        ["Chest"], ["Front Delts", "Triceps"]
    ),
    (
        "Incline Dumbbell Press", "Dumbbell", "Incline Push", "Intermediate",
        ["Chest"], ["Front Delts", "Triceps"]
    ),
    (
        "Dumbbell Fly", "Dumbbell", "Horizontal Adduction", "Beginner",
        ["Chest"], ["Front Delts"]
    ),
    (
        "Cable Chest Fly", "Cable", "Horizontal Adduction", "Beginner",
        ["Chest"], ["Front Delts"]
    ),
    (
        "Overhead Shoulder Press", "Dumbbell", "Vertical Push", "Intermediate",
        ["Front Delts"], ["Side Delts", "Triceps"]
    ),
    (
        "Dumbbell Lateral Raise", "Dumbbell", "Shoulder Abduction", "Beginner",
        ["Side Delts"], ["Traps"]
    ),
    (
        "Reverse Pec Deck", "Machine", "Horizontal Pull", "Beginner",
        ["Rear Delts"], ["Upper Back"]
    ),
    (
        "Barbell Bent Over Row", "Barbell", "Horizontal Pull", "Intermediate",
        ["Upper Back", "Lats"], ["Biceps", "Rear Delts", "Lower Back"]
    ),
    (
        "Lat Pulldown", "Cable", "Vertical Pull", "Beginner",
        ["Lats"], ["Biceps", "Upper Back"]
    ),
    (
        "Pull Up", "Bodyweight", "Vertical Pull", "Advanced",
        ["Lats"], ["Biceps", "Upper Back"]
    ),
    (
        "Seated Cable Row", "Cable", "Horizontal Pull", "Beginner",
        ["Upper Back", "Lats"], ["Biceps", "Rear Delts"]
    ),
    (
        "Barbell Bicep Curl", "Barbell", "Elbow Flexion", "Beginner",
        ["Biceps"], ["Forearms"]
    ),
    (
        "Hammer Curl", "Dumbbell", "Elbow Flexion", "Beginner",
        ["Biceps", "Forearms"], []
    ),
    (
        "Triceps Pushdown", "Cable", "Elbow Extension", "Beginner",
        ["Triceps"], []
    ),
    (
        "Overhead Triceps Extension", "Dumbbell", "Elbow Extension", "Beginner",
        ["Triceps"], ["Front Delts"]
    ),
    (
        "Barbell Back Squat", "Barbell", "Squat", "Advanced",
        ["Quadriceps", "Glutes"], ["Hamstrings", "Lower Back", "Abdominals"]
    ),
    (
        "Leg Press", "Machine", "Squat", "Beginner",
        ["Quadriceps"], ["Glutes", "Hamstrings"]
    ),
    (
        "Romanian Deadlift", "Barbell", "Hip Hinge", "Intermediate",
        ["Hamstrings", "Glutes"], ["Lower Back", "Forearms"]
    ),
    (
        "Leg Curl", "Machine", "Knee Flexion", "Beginner",
        ["Hamstrings"], ["Calves"]
    ),
    (
        "Standing Calf Raise", "Machine", "Plantar Flexion", "Beginner",
        ["Calves"], []
    ),
    (
        "Plank", "Bodyweight", "Core Stabilisation", "Beginner",
        ["Abdominals"], ["Glutes", "Front Delts"]
    ),
    (
        "Cable Crunch", "Cable", "Trunk Flexion", "Beginner",
        ["Abdominals"], []
    ),
]


def seed_catalogue():
    db = SessionLocal()

    try:
        # 1. Insert muscles, or reuse existing ones.
        muscle_records = {}

        for muscle_name in MUSCLES:
            muscle = db.query(Muscle).filter(
                Muscle.name == muscle_name
            ).first()

            if muscle is None:
                muscle = Muscle(name=muscle_name)
                db.add(muscle)
                db.flush()

            muscle_records[muscle_name] = muscle

        # 2. Insert exercises and their muscle relationships.
        for name, equipment, pattern, difficulty, primary, secondary in EXERCISES:

            exercise = db.query(Exercise).filter(
                Exercise.name == name
            ).first()

            if exercise is None:
                exercise = Exercise(
                    name=name,
                    equipment=equipment,
                    movement_pattern=pattern,
                    difficulty=difficulty,
                )
                db.add(exercise)
                db.flush()

            # Combine primary and secondary muscle assignments.
            muscle_assignments = (
                [(muscle, "primary") for muscle in primary]
                + [(muscle, "secondary") for muscle in secondary]
            )

            for muscle_name, role in muscle_assignments:
                muscle = muscle_records[muscle_name]

                existing_link = db.query(ExerciseMuscle).filter(
                    ExerciseMuscle.exercise_id == exercise.id,
                    ExerciseMuscle.muscle_id == muscle.id,
                ).first()

                if existing_link is None:
                    db.add(
                        ExerciseMuscle(
                            exercise_id=exercise.id,
                            muscle_id=muscle.id,
                            role=role,
                        )
                    )
                else:
                    existing_link.role = role

        db.commit()

        print("Exercise catalogue seeded successfully.")
        print(f"Muscles available: {db.query(Muscle).count()}")
        print(f"Exercises available: {db.query(Exercise).count()}")
        print(
            "Exercise-muscle relationships: "
            f"{db.query(ExerciseMuscle).count()}"
        )

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_catalogue()
