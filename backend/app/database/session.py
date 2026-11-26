
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.core.config import settings


# Create the database engine
engine = create_engine(
    settings.DATABASE_URL,
    echo=True # prints SQL queries in your terminal
)


# Create a factory for database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# Provide a database session to API endpoints
def get_db():
    db: Session = SessionLocal()

    try:
        yield db
    finally:
        db.close()
