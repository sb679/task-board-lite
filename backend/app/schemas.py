"""Pydantic schemas for request/response validation."""

from datetime import datetime
from pydantic import BaseModel, Field


class TeamCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, description="Team name")


class TeamResponse(BaseModel):
    id: str
    name: str
    created_at: datetime | None = None

    model_config = {"from_attributes": True}


class TaskCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, description="Task title")
    status: str = Field(default="todo", description="Initial status (todo, in_progress, done)")


class TaskStatusUpdateRequest(BaseModel):
    status: str = Field(..., description="New status (todo, in_progress, done)")
    version: int | None = Field(default=None, description="Expected version for optimistic locking")


class TaskResponse(BaseModel):
    id: str
    team_id: str
    title: str
    status: str
    created_at: datetime | None = None
    updated_at: datetime | None = None
    version: int = 1

    model_config = {"from_attributes": True}


class BoardResponse(BaseModel):
    team_id: str
    tasks: list[TaskResponse]
