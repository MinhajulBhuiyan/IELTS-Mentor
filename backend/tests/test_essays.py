import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app


@pytest.fixture
def client():
    engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, expire_on_commit=False)

    def override():
        with Session() as s:
            yield s

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


GOOD = {"module": "academic", "task": "task2", "prompt": "Some people say X. Discuss.", "text": "  One two three four.  "}


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_create_and_list(client):
    r = client.post("/essays", json=GOOD)
    assert r.status_code == 201
    created = r.json()
    assert created["word_count"] == 4
    assert created["text"] == "One two three four."
    listed = client.get("/essays").json()
    assert [e["id"] for e in listed] == [created["id"]]
    assert client.get(f"/essays/{created['id']}").status_code == 200


def test_newest_first(client):
    client.post("/essays", json={**GOOD, "text": "first"})
    client.post("/essays", json={**GOOD, "text": "second"})
    assert len(client.get("/essays").json()) == 2


@pytest.mark.parametrize(
    "patch",
    [{"module": "bogus"}, {"task": "task3"}, {"prompt": ""}, {"text": ""}, {"text": "   "}],
)
def test_validation(client, patch):
    assert client.post("/essays", json={**GOOD, **patch}).status_code == 422


def test_not_found(client):
    assert client.get("/essays/00000000-0000-0000-0000-000000000000").status_code == 404
