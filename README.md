# AgentGate – Human-in-the-Loop Approval Management System

## 1. Project Overview

AgentGate is a Human-in-the-Loop (HITL) Approval Management System designed to ensure that AI agents cannot execute sensitive or high-risk actions without human authorization.

The system provides a centralized dashboard where users can create approval requests, review supporting evidence, approve or deny requests, and monitor activities.

It also includes automatic timeout handling to deny pending requests when their deadlines expire.

## 2. Problem Statement

AI agents can automate tasks, but certain operations require human supervision and authorization.

Without proper approval mechanisms, sensitive actions may be executed without verification.

AgentGate addresses this challenge by providing a structured approval workflow with evidence tracking, reviewer decisions, automatic timeout handling, and activity monitoring.

## 3. Project Objectives

- Implement a Human-in-the-Loop approval workflow.
- Allow AI agents to submit approval requests.
- Provide evidence packs for informed decisions.
- Allow authorized reviewers to approve or deny requests.
- Automatically deny expired pending requests.
- Maintain an activity timeline for auditing.
- Provide a user-friendly approval dashboard.

## 4. Technologies Used

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL

### Frontend
- React
- TypeScript
- Vite
- CSS

### Database and Deployment
- Supabase PostgreSQL
- Render (Backend Hosting)
- Vercel (Frontend Hosting)

### API Documentation
- Swagger UI

## 5. Main Features

### Approval Management
- Create approval requests.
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
- Automatic decisions are stored in approval results.
- Evidence packs remain available.

### Activity Timeline
- Track request creation events.
- Track approval and denial events.
- Display reviewer information.
- Display timestamps.
- Show automatic timeout events.

## 6. System Architecture

The application consists of three main layers:

1. **Frontend:** React and TypeScript dashboard.
2. **Backend:** FastAPI REST API.
3. **Database:** PostgreSQL hosted through Supabase.

The frontend communicates with the backend through REST APIs.

The backend processes approval requests, manages reviewer decisions, performs expiration checks, and stores information in the database.

## 7. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/approvals` | Create approval request |
| GET | `/approvals` | List approval requests |
| GET | `/approvals/{request_id}` | Get approval details |
| GET | `/activity` | Retrieve activity events |

Additional endpoints support approval decisions, evidence management, and workflow operations.

### API Documentation

Swagger UI:

`https://agentgate-backend.onrender.com/docs`

## 8. Project Structure

```text
AgentGate-Approval/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── approval_service.py
│   ├── database.py
│   └── requirements.txt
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

- Python 3.10+
- Node.js and npm
- Visual Studio Code
- PostgreSQL database

### Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the database connection using the `DATABASE_URL` environment variable.

Start the backend:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend URL:

`http://127.0.0.1:8000`

Swagger documentation:

`http://127.0.0.1:8000/docs`

### Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Use the actual port displayed by Vite if it selects a different port.

## 10. Deployment

### Backend – Render

The FastAPI backend is deployed using Render.

- Hosting: Render
- Framework: FastAPI
- Server: Uvicorn
- Database: Supabase PostgreSQL

### Frontend – Vercel

The React and TypeScript frontend is deployed using Vercel.

The frontend communicates with the deployed backend through its API URL.

CORS is configured to allow requests from the local development environment and deployed frontend.

## 11. Approval Workflow

1. An AI agent or user submits an approval request.
2. The backend receives and stores the request.
3. An evidence pack is associated with the request.
4. The reviewer examines the request and supporting evidence.
5. The reviewer approves or denies the request.
6. If the deadline expires while the request is pending, the system automatically denies it.
7. All workflow events are recorded in the activity timeline.

## 12. Testing

The project includes testing of the following functionalities:

- Backend health check.
- Approval request creation.
- Approval request listing.
- Individual request details.
- Approve and deny operations.
- Evidence pack creation and retrieval.
- Activity timeline.
- Automatic timeout handling.
- Frontend and backend integration.

## 13. Future Enhancements

- Slack notifications for approval requests.
- Role-based reviewer access.
- Advanced audit logs.
- Improved evidence visualization.
- Integration with additional AI agent frameworks.

## 14. Conclusion

AgentGate provides a structured Human-in-the-Loop approval mechanism for AI-driven workflows.

It improves control, accountability, and transparency by ensuring that sensitive actions require human authorization and expired requests are automatically denied.

The project demonstrates how AI automation can be combined with human supervision to build safer and more accountable AI systems.

---

**Project Name:** AgentGate – Approval Management System

**Project Type:** Human-in-the-Loop Approval System

**Backend:** Python, FastAPI

**Frontend:** React, TypeScript

**Database:** PostgreSQL (Supabase)

**Backend Hosting:** Render

**Frontend Hosting:** Vercel
