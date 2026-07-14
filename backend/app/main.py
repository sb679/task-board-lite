"""Task Board Lite — FastAPI backend with SQLite persistence."""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import init_db, get_db, TeamModel, TaskModel
from app.schemas import (
    TeamCreateRequest,
    TeamResponse,
    TaskCreateRequest,
    TaskStatusUpdateRequest,
    TaskResponse,
    BoardResponse,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    init_db()
    yield


app = FastAPI(title="Task Board Lite", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

VALID_STATUSES = {"todo", "in_progress", "done"}


def _next_id(db: Session, prefix: str) -> str:
    """Generate a simple unique ID."""
    if prefix == "team":
        count = db.query(TeamModel).count()
    else:
        count = db.query(TaskModel).count()
    return f"{prefix}-{count + 1}"


# --------------------------------------------------------------------------- #
#  Health
# --------------------------------------------------------------------------- #

@app.get("/health")
def health_check():
    return {"status": "healthy"}


# --------------------------------------------------------------------------- #
#  Teams
# --------------------------------------------------------------------------- #

@app.get("/teams")
def list_teams(db: Session = Depends(get_db)):
    teams = db.query(TeamModel).all()
    return teams


@app.post("/teams", response_model=TeamResponse)
def create_team(payload: TeamCreateRequest, db: Session = Depends(get_db)):
    team = TeamModel(
        id=_next_id(db, "team"),
        name=payload.name,
        created_at=datetime.now(timezone.utc),
    )
    db.add(team)
    db.commit()
    db.refresh(team)
    return team


# --------------------------------------------------------------------------- #
#  Tasks
# --------------------------------------------------------------------------- #

@app.post("/teams/{team_id}/tasks", response_model=TaskResponse)
def create_task(team_id: str, payload: TaskCreateRequest, db: Session = Depends(get_db)):
    team = db.query(TeamModel).filter(TeamModel.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="team not found")

    if payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400,
                            detail=f"invalid status '{payload.status}'. Must be one of: {VALID_STATUSES}")

    now = datetime.now(timezone.utc)
    task = TaskModel(
        id=_next_id(db, "task"),
        team_id=team_id,
        title=payload.title,
        status=payload.status,
        created_at=now,
        updated_at=now,
        version=1,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.patch("/tasks/{task_id}/status", response_model=TaskResponse)
def update_task_status(task_id: str, payload: TaskStatusUpdateRequest, db: Session = Depends(get_db)):
    task = db.query(TaskModel).filter(TaskModel.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="task not found")

    if payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400,
                            detail=f"invalid status '{payload.status}'. Must be one of: {VALID_STATUSES}")

    # Optimistic locking: if version provided, check for conflicts
    if payload.version is not None and payload.version != task.version:
        raise HTTPException(
            status_code=409,
            detail=f"version conflict: expected {payload.version}, got {task.version}. Please refresh and retry.",
        )

    task.status = payload.status
    task.version += 1
    task.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(task)
    return task


# --------------------------------------------------------------------------- #
#  Board
# --------------------------------------------------------------------------- #

@app.get("/teams/{team_id}/board", response_model=BoardResponse)
def get_board(team_id: str, db: Session = Depends(get_db)):
    team = db.query(TeamModel).filter(TeamModel.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="team not found")

    team_tasks = db.query(TaskModel).filter(TaskModel.team_id == team_id).all()
    return BoardResponse(team_id=team_id, tasks=team_tasks)
