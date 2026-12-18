from collections.abc import Iterator
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import REPO_ROOT, settings


class Base(DeclarativeBase):
    pass


database_url = settings.database_url
# Supabase and common managed PostgreSQL providers may supply postgres://.
if database_url.startswith("postgres://"):
    database_url = "postgresql://" + database_url[len("postgres://"):]
if database_url.startswith("postgresql://"):
    database_url = "postgresql+psycopg://" + database_url[len("postgresql://"):]
connect_args = {}
if database_url.startswith("sqlite"):
    connect_args["check_same_thread"] = False
elif database_url.startswith("postgresql"):
    connect_args = {"sslmode": "require"}

engine = create_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
if database_url.startswith("postgresql") and settings.app_env.lower() in {"development", "dev", "local"}:
    try:
        with engine.connect():
            pass
    except Exception:
        database_url = f"sqlite:///{REPO_ROOT / 'repository.db'}"
        engine.dispose()
        engine = create_engine(database_url, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


def init_db() -> None:
    # Import all models before creating tables.
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
