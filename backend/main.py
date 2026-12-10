
import asyncio
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db, SessionLocal

from schemas import (
    ApprovalCreate,
    ApprovalResponse,
    ApprovalDetailResponse,
    DecisionInput,
    DecisionResponse,
    ActivityResponse,
)

from approval_service import (
    create_request,
    get_all_requests,
    get_request_details,
    decide_request,
    expire_pending_requests,
    get_activity_events,
)


# =====================================================
# DATABASE INITIALIZATION
# =====================================================

Base.metadata.create_all(bind=engine)


# =====================================================
# AUTOMATIC TIMEOUT WORKER
# =====================================================

async def timeout_worker():
    while True:
        db = SessionLocal()

        try:
            expire_pending_requests(db)

        except Exception as e:
            print(f"[Timeout Worker Error] {e}")

        finally:
            db.close()

        await asyncio.sleep(5)


# =====================================================
# APPLICATION LIFESPAN
# =====================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(timeout_worker())

    yield

    task.cancel()

    try:
        await task

    except asyncio.CancelledError:
        pass


# =====================================================
# FASTAPI APPLICATION
# =====================================================

app = FastAPI(
    title="AgentGate Approval API",
    description=(
        "Human-in-the-loop approval management system "
        "with automatic timeout denial and activity tracking."
    ),
    version="1.1.0",
    lifespan=lifespan,
)


# =====================================================
# CORS CONFIGURATION
# =====================================================

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",

    "https://agent-gate-approval-bmf7bt4pp-ruchikam-s-projects1.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "service": "AgentGate Approval API",
        "version": "1.1.0",
    }


@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "service": "AgentGate",
    }


# =====================================================
# CREATE APPROVAL
# =====================================================

@app.post(
    "/approvals",
    response_model=ApprovalResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Approvals"],
)
def create_approval_request(
    payload: ApprovalCreate,
    db: Session = Depends(get_db),
):
    try:
        new_request = create_request(payload, db)
        return new_request

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create request: {str(e)}",
        )


# =====================================================
# LIST APPROVALS
# =====================================================

@app.get(
    "/approvals",
    response_model=List[ApprovalResponse],
    tags=["Approvals"],
)
def list_approvals(
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return get_all_requests(
        db,
        status_filter=status_filter,
    )


# =====================================================
# ACTIVITY TIMELINE
# =====================================================

@app.get(
    "/activity",
    response_model=List[ActivityResponse],
    tags=["Activity"],
)
def list_activity(db: Session = Depends(get_db)):
    try:
        return get_activity_events(db)

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve activity: {str(e)}",
        )


# =====================================================
# APPROVAL DETAILS
# =====================================================

@app.get(
    "/approvals/{request_id}",
    response_model=ApprovalDetailResponse,
    tags=["Approvals"],
)
def get_approval_details(
    request_id: str,
    db: Session = Depends(get_db),
):
    details = get_request_details(request_id, db)

    if not details:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Approval request '{request_id}' not found.",
        )

    return details


# =====================================================
# APPROVE / DENY
# =====================================================

@app.post(
    "/approvals/{request_id}/decision",
    response_model=DecisionResponse,
    tags=["Approvals"],
)
def submit_decision(
    request_id: str,
    payload: DecisionInput,
    db: Session = Depends(get_db),
):
    if payload.decision.lower() not in ["approved", "denied"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Decision must be either 'approved' or 'denied'.",
        )

    result, err_msg = decide_request(
        request_id,
        payload,
        db,
    )

    if err_msg:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=err_msg,
        )

    return result
