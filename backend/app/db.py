from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import NullPool

from app.config import normalize_db_url, settings


class Base(DeclarativeBase):
    pass


@lru_cache
def get_engine() -> Engine:
    if not settings.database_url:
        raise RuntimeError("DATABASE_URL is not set. Copy .env.example to .env and fill it in.")
    # Supabase transaction pooler: no client-side pool, no prepared statements.
    return create_engine(
        normalize_db_url(settings.database_url),
        poolclass=NullPool,
        connect_args={"prepare_threshold": None},
    )


def get_db() -> Iterator[Session]:
    with sessionmaker(bind=get_engine(), expire_on_commit=False)() as session:
        yield session
