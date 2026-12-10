from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class EvidenceInput(BaseModel):
    summary: str
    source: str
    risk_reason: str
    affected_resources: List[str] = Field(default_factory=list)
    supporting_data: Dict[str, Any] = Field(default_factory=dict)


class ApprovalCreate(BaseModel):
    title: str
    description: str
    requested_by: str
    action_type: str
    risk_level: str = "medium"
    timeout_minutes: int = Field(default=30, gt=0, le=10080)
    evidence: EvidenceInput


class DecisionInput(BaseModel):
    reviewer: str
    decision: str
    comments: Optional[str] = None


class EvidenceResponse(BaseModel):
    summary: str
    source: str
    risk_reason: str
    affected_resources: List[str]
    supporting_data: Dict[str, Any]

    class Config:
        from_attributes = True


class ApprovalResponse(BaseModel):
    id: str
    title: str
    description: str
    requested_by: str
    action_type: str
    risk_level: str
    status: str
    created_at: datetime
    expires_at: datetime
    evidence: Optional[List[EvidenceResponse]] = []

    class Config:
        from_attributes = True


class DecisionResponse(BaseModel):
    request_id: str
    decision: str
    reviewer: str
    comments: Optional[str] = None
    decided_at: datetime

    class Config:
        from_attributes = True


class ApprovalDetailResponse(BaseModel):
    request: ApprovalResponse
    evidence: List[EvidenceResponse]
    result: Optional[DecisionResponse] = None
class ActivityResponse(BaseModel):
    request_id: str
    title: str
    event_type: str
    description: str
    actor: str
    timestamp: datetime