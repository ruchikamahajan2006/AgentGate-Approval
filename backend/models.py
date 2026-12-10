import uuid
from datetime import datetime, timezone
from sqlalchemy import JSON, Column, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import relationship
from database import Base


def generate_id():
    return str(uuid.uuid4())


def utc_now():
    return datetime.now(timezone.utc)


class ApprovalRequest(Base):
    __tablename__ = "approval_requests"

    id = Column(String, primary_key=True, default=generate_id)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    requested_by = Column(String, nullable=False)
    action_type = Column(String, nullable=False)
    risk_level = Column(String, default="medium")
    status = Column(String, default="pending")  # pending, approved, denied
    created_at = Column(DateTime(timezone=True), default=utc_now)
    expires_at = Column(DateTime(timezone=True), nullable=False)

    evidence = relationship("EvidencePack", back_populates="request", cascade="all, delete-orphan")
    result = relationship("ApprovalResult", back_populates="request", uselist=False, cascade="all, delete-orphan")


class EvidencePack(Base):
    __tablename__ = "evidence_packs"

    id = Column(String, primary_key=True, default=generate_id)
    request_id = Column(String, ForeignKey("approval_requests.id"), nullable=False)
    summary = Column(Text, nullable=False)
    source = Column(String, nullable=False)
    risk_reason = Column(Text, nullable=False)
    affected_resources = Column(JSON, default=list)
    supporting_data = Column(JSON, default=dict)

    request = relationship("ApprovalRequest", back_populates="evidence")


class ApprovalResult(Base):
    __tablename__ = "approval_results"

    id = Column(String, primary_key=True, default=generate_id)
    request_id = Column(String, ForeignKey("approval_requests.id"), nullable=False, unique=True)
    decision = Column(String, nullable=False)  # approved, denied
    reviewer = Column(String, nullable=False)
    comments = Column(Text, nullable=True)
    decided_at = Column(DateTime(timezone=True), default=utc_now)

    request = relationship("ApprovalRequest", back_populates="result")