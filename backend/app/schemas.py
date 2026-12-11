import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class EssayCreate(BaseModel):
    module: Literal["academic", "general"]
    task: Literal["task1", "task2"]
    prompt: str = Field(min_length=1, max_length=2000)
    text: str = Field(min_length=1, max_length=20000)


class EssayOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module: str
    task: str
    prompt: str
    text: str
    word_count: int
    created_at: datetime
