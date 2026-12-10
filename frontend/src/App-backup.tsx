
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type Status = "pending" | "approved" | "denied";

type Evidence = {
  summary?: string;
  source?: string;
  risk_reason?: string;
  affected_resources?: string[];
  supporting_data?: Record<string, unknown>;
};

type Approval = {
  id: string;
  title: string;
  description: string;
  requestedBy: string;
  action: string;
  risk: string;
  status: Status;
  evidence: string;
  evidenceSource: string;
  riskReason: string;
  affectedResources: string[];
  supportingData: string[];
  createdAt: string;
  expiresAt: string;
  reviewer?: string;
  decisionReason?: string;
};

type ActivityEvent = {
  id: string;
  requestId: string;
  title: string;
  type: "created" | "approved" | "denied";
  description: string;
  actor: string;
  timestamp: string;
};

function mapApproval(item: any): Approval {
  const evidence: Evidence = Array.isArray(item.evidence)
    ? item.evidence[0] || {}
    : item.evidence || {};

  const supportingData = evidence.supporting_data || {};

  return {
    id: String(item.id),
    title: item.title || "Untitled Request",
    description: item.description || "",
    requestedBy: item.requested_by || "Unknown",
    action: item.action_type || "Unknown",
    risk: item.risk_level || "Unknown",
    status: item.status,
    evidence: evidence.summary || "No evidence summary",
    evidenceSource: evidence.source || "Not provided",
    riskReason: evidence.risk_reason || "Not provided",
    affectedResources: evidence.affected_resources || [],
    supportingData: Object.entries(supportingData).map(
      ([key, value]) => `${key}: ${String(value)}`
    ),
    createdAt: item.created_at,
    expiresAt: item.expires_at,
    reviewer: item.reviewer,
    decisionReason: item.decision_reason,
  };
}

const formatDate = (value: string) =>
  value ? new Date(value).toLocaleString() : "Not available";

export default function App() {
  const [requests, setRequests] = useState<Approval[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  const [selected, setSelected] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState("approvals");

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // FETCH APPROVALS
  async function fetchApprovals() {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/approvals`);

      if (!response.ok) {
        throw new Error(`Backend returned ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response from backend.");
      }

      const mapped = data.map(mapApproval);

      setRequests(mapped);

      setSelected((previous) =>
        mapped.some((r) => r.id === previous)
          ? previous
          : mapped[0]?.id || ""
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  }

  // FETCH REAL ACTIVITY FROM FASTAPI
  async function fetchActivity() {
    try {
      setActivityLoading(true);

      const response = await fetch(`${API_URL}/activity`);

      if (!response.ok) {
        throw new Error(`Activity API returned ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid activity response.");
      }

      const mapped: ActivityEvent[] = data.map(
        (item: any, index: number) => ({
          id: `${item.request_id}-${item.event_type}-${item.timestamp}-${index}`,
          requestId: String(item.request_id),
          title: item.title || "Approval Request",
          type: item.event_type,
          description: item.description || "Activity recorded",
          actor: item.actor || "Unknown",
          timestamp: item.timestamp,
        })
      );

      setEvents(mapped);
    } catch (error) {
      console.error("Activity API error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load activity."
      );
    } finally {
      setActivityLoading(false);
    }
  }

  // INITIAL LOAD
  useEffect(() => {
    fetchApprovals();
    fetchActivity();
  }, []);

  const current = requests.find((r) => r.id === selected);

  const filtered = requests.filter(
    (r) => filter === "all" || r.status === filter
  );

  const pending = requests.filter(
    (r) => r.status === "pending"
  ).length;

  const approved = requests.filter(
    (r) => r.status === "approved"
  ).length;

  const denied = requests.filter(
    (r) => r.status === "denied"
  ).length;

  // APPROVE OR DENY REQUEST
  async function decide(status: "approved" | "denied") {
    if (!current || current.status !== "pending" || saving) return;

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/approvals/${encodeURIComponent(current.id)}/decision`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            decision: status,
            reviewer: "Admin",
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail = result.detail;

        const errorMessage =
          typeof detail === "string"
            ? detail
            : JSON.stringify(detail || result);

        throw new Error(
          errorMessage || `Decision failed: ${response.status}`
        );
      }

      // Refresh both approvals and activity
      await Promise.all([
        fetchApprovals(),
        fetchActivity(),
      ]);

      setMessage(`Request ${status} successfully!`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit decision."
      );
    } finally {
      setSaving(false);
    }
  }

  // NAVIGATION
  function navigate(target: string) {
    setPage(target);
    setMessage("");

    if (target === "activity") {
      fetchActivity();
    }
  }

  function selectRequest(id: string) {
    setSelected(id);
    setPage("approvals");
    setMessage("");
  }

  // REFRESH ALL DATA
  async function refreshAll() {
    await Promise.all([
      fetchApprovals(),
      fetchActivity(),
    ]);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>◆ AgentGate</h2>
        <p>APPROVAL CENTER</p>

        <div
          className={`nav ${page === "approvals" ? "active" : ""}`}
          onClick={() => navigate("approvals")}
        >
          ▦ &nbsp; Approvals
        </div>

        <div
          className={`nav ${page === "activity" ? "active" : ""}`}
          onClick={() => navigate("activity")}
        >
          ◷ &nbsp; Activity
        </div>

        <div
          className={`nav ${page === "evidence" ? "active" : ""}`}
          onClick={() => navigate("evidence")}
        >
          ▤ &nbsp; Evidence Packs
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <span className="muted">
              WORKSPACE / {page.toUpperCase()}
            </span>

            <h1>
              {page === "approvals"
                ? "Approval Dashboard"
                : page === "activity"
                ? "Activity Timeline"
                : "Evidence Packs"}
            </h1>

            <p>
              {page === "approvals"
                ? "Review and manage AI agent requests."
                : page === "activity"
                ? "Track approval workflow events and reviewer actions."
                : "Inspect evidence supporting each approval decision."}
            </p>
          </div>

          <div>
            <span className="demo">● LIVE BACKEND</span>

            <button
              onClick={refreshAll}
              disabled={loading || activityLoading}
            >
              {loading || activityLoading
                ? "Loading..."
                : "↻ Refresh"}
            </button>
          </div>
        </header>

        {message && <p className="message">{message}</p>}

        {loading ? (
          <section className="panel">
            <h2>Loading approval records...</h2>
          </section>
        ) : (
          <>
            {/* DASHBOARD STATISTICS */}

            <section className="stats">
              <div className="stat">
                <span>Total Requests</span>
                <h2>{requests.length}</h2>
              </div>

              <div className="stat">
                <span>Pending</span>
                <h2>{pending}</h2>
              </div>

              <div className="stat">
                <span>Approved</span>
                <h2>{approved}</h2>
              </div>

              <div className="stat">
                <span>Denied</span>
                <h2>{denied}</h2>
              </div>
            </section>

            {/* APPROVALS PAGE */}

            {page === "approvals" && (
              <section className="workspace">
                <div className="panel">
                  <h2>Approval Requests</h2>

                  <div className="filters">
                    {["all", "pending", "approved", "denied"].map((f) => (
                      <button
                        key={f}
                        className={filter === f ? "active-filter" : ""}
                        onClick={() => setFilter(f)}
                      >
                        {f.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {filtered.length === 0 && (
                    <p>No approval requests found.</p>
                  )}

                  {filtered.map((request) => (
                    <div
                      key={request.id}
                      className={`request ${
                        selected === request.id ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelected(request.id);
                        setMessage("");
                      }}
                    >
                      <h3>{request.title}</h3>
                      <p>{request.requestedBy}</p>

                      <span className={`badge ${request.status}`}>
                        {request.status}
                      </span>

                      <span className="risk">
                        {request.risk} risk
                      </span>
                    </div>
                  ))}
                </div>

                <div className="panel details">
                  {current ? (
                    <>
                      <span className="muted">REQUEST DETAILS</span>

                      <h2>{current.title}</h2>

                      <span className={`badge ${current.status}`}>
                        {current.status}
                      </span>

                      <hr />

                      <h3>Request Information</h3>
                      <p>{current.description}</p>

                      <div className="information">
                        <div>
                          <span>Request ID</span>
                          <strong>{current.id}</strong>
                        </div>

                        <div>
                          <span>Requested By</span>
                          <strong>{current.requestedBy}</strong>
                        </div>

                        <div>
                          <span>Action Type</span>
                          <strong>{current.action}</strong>
                        </div>

                        <div>
                          <span>Risk Level</span>
                          <strong>{current.risk}</strong>
                        </div>
                      </div>

                      <hr />

                      <h3>Evidence Pack</h3>

                      <div className="evidence">
                        <strong>Evidence Summary</strong>
                        <p>{current.evidence}</p>

                        <strong>Evidence Source</strong>
                        <p>{current.evidenceSource}</p>

                        <strong>Risk Reason</strong>
                        <p>{current.riskReason}</p>
                      </div>

                      <hr />

                      <h3>Review Decision</h3>

                      {current.status === "pending" ? (
                        <div className="actions">
                          <button
                            className="approve"
                            disabled={saving}
                            onClick={() => decide("approved")}
                          >
                            {saving ? "Saving..." : "✓ Approve"}
                          </button>

                          <button
                            className="deny"
                            disabled={saving}
                            onClick={() => decide("denied")}
                          >
                            {saving ? "Saving..." : "✕ Deny"}
                          </button>
                        </div>
                      ) : (
                        <div className="evidence">
                          <p>Decision: {current.status}</p>

                          <p>
                            Reviewer: {current.reviewer || "Admin / System"}
                          </p>

                          <p>
                            {current.decisionReason ||
                              "Decision recorded by backend."}
                          </p>
                        </div>
                      )}

                      <div className="evidence">
                        <p>
                          Created: {formatDate(current.createdAt)}
                        </p>

                        <p>
                          Expires: {formatDate(current.expiresAt)}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p>Select a request to see details.</p>
                  )}
                </div>
              </section>
            )}

            {/* REAL ACTIVITY TIMELINE */}

            {page === "activity" && (
              <section className="panel page-panel">
                <div className="page-title-row">
                  <div>
                    <h2>Approval Activity</h2>

                    <p>
                      Actual workflow events fetched from the backend.
                    </p>
                  </div>

                  <span className="demo">
                    {events.length} EVENTS
                  </span>
                </div>

                <div className="activity-list">
                  {activityLoading ? (
                    <p>Loading activity...</p>
                  ) : events.length === 0 ? (
                    <p>No activity events found.</p>
                  ) : (
                    events.map((event) => (
                      <div
                        className="activity-item"
                        key={event.id}
                      >
                        <div className={`activity-icon ${event.type}`}>
                          {event.type === "created"
                            ? "+"
                            : event.type === "approved"
                            ? "✓"
                            : "×"}
                        </div>

                        <div className="activity-content">
                          <div className="activity-heading">
                            <strong>{event.title}</strong>

                            <span
                              className={`badge ${
                                event.type === "created"
                                  ? "pending"
                                  : event.type
                              }`}
                            >
                              {event.type}
                            </span>
                          </div>

                          <p>{event.description}</p>

                          <p className="muted">
                            Actor: {event.actor}
                          </p>

                          <span className="muted">
                            Request {event.requestId} ·{" "}
                            {formatDate(event.timestamp)}
                          </span>

                          <button
                            className="text-button"
                            onClick={() =>
                              selectRequest(event.requestId)
                            }
                          >
                            View request →
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* EVIDENCE PACKS */}

            {page === "evidence" && (
              <section className="panel page-panel">
                <div className="page-title-row">
                  <div>
                    <h2>Evidence Packs</h2>

                    <p>
                      Review the information supplied with each approval request.
                    </p>
                  </div>

                  <span className="demo">
                    {requests.length} PACKS
                  </span>
                </div>

                <div className="evidence-list">
                  {requests.map((request) => (
                    <div
                      className="evidence-card"
                      key={request.id}
                    >
                      <div className="evidence-card-top">
                        <div>
                          <span className="muted">
                            EVIDENCE · REQUEST {request.id}
                          </span>

                          <h3>{request.title}</h3>

                          <p>
                            {request.requestedBy} · {request.action}
                          </p>
                        </div>

                        <span className={`badge ${request.status}`}>
                          {request.status}
                        </span>
                      </div>

                      <div className="evidence-detail-grid">
                        <div>
                          <span>Evidence Summary</span>
                          <strong>{request.evidence}</strong>
                        </div>

                        <div>
                          <span>Evidence Source</span>
                          <strong>{request.evidenceSource}</strong>
                        </div>

                        <div>
                          <span>Risk Level</span>
                          <strong>{request.risk}</strong>
                        </div>

                        <div>
                          <span>Risk Reason</span>
                          <strong>{request.riskReason}</strong>
                        </div>

                        <div>
                          <span>Affected Resources</span>
                          <strong>
                            {request.affectedResources.join(", ") ||
                              "None provided"}
                          </strong>
                        </div>

                        <div>
                          <span>Supporting Data</span>
                          <strong>
                            {request.supportingData.join(" · ") ||
                              "None provided"}
                          </strong>
                        </div>

                        <div>
                          <span>Request Created</span>
                          <strong>{formatDate(request.createdAt)}</strong>
                        </div>

                        <div>
                          <span>Decision / Expiry</span>
                          <strong>
                            {request.status === "pending"
                              ? `Expires: ${formatDate(request.expiresAt)}`
                              : request.decisionReason || request.status}
                          </strong>
                        </div>
                      </div>

                      <button
                        className="text-button"
                        onClick={() => selectRequest(request.id)}
                      >
                        Open approval request →
                      </button>
                    </div>
                  ))}
                </div>

                <p className="demo-note">
                  Evidence is loaded from the backend approval records.
                </p>
              </section>
            )}
          </>
        )}

        <footer>
          AgentGate · Human-in-the-loop Approval System
          <br />
          Connected to FastAPI backend
        </footer>
      </main>
    </div>
  );
}
