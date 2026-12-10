# AgentGate – Approval Management System

## 1. Project Overview

AgentGate is a Human-in-the-Loop Approval Management System designed to ensure that AI agents cannot perform sensitive or high-risk actions without human authorization.

The system allows users to create approval requests, review supporting evidence, approve or deny requests, and track all activities through an interactive dashboard.

It also includes an automatic timeout mechanism that denies pending requests when their deadlines expire.

## 2. Problem Statement

AI agents can perform automated tasks, but certain actions require human supervision and authorization.

Without an approval mechanism, sensitive actions could be executed without proper verification.

AgentGate addresses this problem by providing a centralized approval management system with evidence tracking, reviewer decisions, automatic timeout handling, and activity monitoring.

## 3. Objectives

- Implement a human-in-the-loop approval workflow.
- Allow AI agents to submit approval requests.
- Provide evidence packs for informed decisions.
- Allow reviewers to approve or deny requests.
- Automatically deny expired pending requests.
- Maintain an activity timeline for auditing.
- Provide a user-friendly dashboard.

## 4. Technologies Used

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite

### Frontend
- React
- TypeScript
- Vite
- CSS

### API Documentation
- Swagger UI

## 5. Main Features

### Approval Management
- Create new approval requests.
- View all approval requests.
- Filter requests by status.
- View individual request details.
- Approve or deny pending requests.

### Evidence Pack Management
- Store supporting evidence.
- Display evidence summaries.
- Show risk reasons.
- Track affected resources.
- Preserve supporting data.

### Automatic Timeout Handling
- Every request has an expiry deadline.
- Expired pending requests are automatically denied when the backend performs an expiration check.
- The system records the reviewer as SYSTEM.
- The automatic denial is stored in the approval results.
- Evidence packs remain available.

### Activity Timeline
- Track request creation events.
- Track approval and denial events.
- Display reviewer information.
- Display timestamps.
- Show automatic timeout events.

## 6. System Architecture

The application consists of three main layers:

1. React + TypeScript frontend
2. FastAPI backend
3. SQLite database

The frontend communicates with the backend through REST APIs.

The backend processes requests, manages approval decisions, handles expiration checks, and stores information in the SQLite database.

## 7. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check backend health |
| POST | /approvals | Create approval request |
| GET | /approvals | List approval requests |
| GET | /approvals/{request_id} | Get request details |

Additional endpoints handle approval decisions, evidence packs, and activity events.

For the complete endpoint list, visit Swagger UI.

## 8. Project Structure

```text
AgentGate-Approval/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── approval_service.py
│   └── database.py
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── ...
│   ├── package.json
│   └── ...
│
└── README.md
```

## 9. Installation and Setup

### Prerequisites

- Python installed
- Node.js and npm installed
- Visual Studio Code

### Backend Setup

Open a terminal inside the backend folder.

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend URL:

http://127.0.0.1:8000

Swagger documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

Open another terminal inside the frontend folder.

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## 10. Approval Workflow

1. An AI agent or user submits an approval request.
2. The backend stores the request.
3. An evidence pack is associated with the request.
4. The reviewer examines the request and supporting evidence.
5. The reviewer approves or denies the request.
6. If the deadline expires while the request is pending, the system automatically denies it.
7. All workflow events are recorded in the activity timeline.

## 11. Testing

The following functionalities have been tested:

- Backend health check.
- Approval request creation.
- Approval request listing.
- Individual request details.
- Approve and deny operations.
- Evidence pack creation and retrieval.
- Activity timeline.
- Automatic timeout and denial.
- Frontend and backend integration.

## 12. Conclusion

AgentGate provides a structured Human-in-the-Loop approval mechanism for AI-driven workflows.

It improves control, accountability, and transparency by ensuring that sensitive actions require authorization and that expired requests are automatically denied.

The project demonstrates how AI automation can be combined with human supervision to create a safer and more accountable system.

---

**Project Name:** AgentGate – Approval Management System

**Project Type:** Human-in-the-Loop Approval System

**Backend:** Python, FastAPI

**Frontend:** React, TypeScript

**Database:** SQLite