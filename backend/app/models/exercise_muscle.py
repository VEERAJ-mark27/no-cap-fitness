from sqlalchemy import(
    Integer,
    String,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base 

class ExerciseMuscle(Base):
    __tablename__ = "exercise_muscles"

    __table_args__ = (
        UniqueConstraint(
            "exercise_id",
            "muscle_id",
            name="unique_exercise_muscle"
        ),
        CheckConstraint(
            "role IN ('primary', 'secondary')",
            name="valid_muscle_role"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    exercise_id: Mapped[int] = mapped_column(
        ForeignKey("exercises.id"),
        nullable=False
    )

    muscle_id: Mapped[int] = mapped_column(
        ForeignKey("muscles.id"),
        nullable=False
    )

    role: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )


