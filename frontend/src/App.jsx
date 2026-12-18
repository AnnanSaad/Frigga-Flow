
import { useState } from "react";
import "./App.css";

const initialIncidents = [
  {
    id: "INC-1042",
    service: "payment-service",
    title: "Elevated API response latency",
    environment: "Production",
    severity: "Critical",
    repository: "payments-api",
    commit: "a82f91c",
    confidence: 94,
    status: "Investigating",
    time: "2 minutes ago",
    evidence: ["API latency increased by 340%", "Database connection pool saturation", "Deployment detected: v2.4.1"],
  },
  {
    id: "INC-1041",
    service: "auth-service",
    title: "Authentication failures detected",
    environment: "Production",
    severity: "High",
    repository: "identity-service",
    commit: "f31d2a8",
    confidence: 87,
    status: "Pending Approval",
    time: "18 minutes ago",
    evidence: ["Login failure rate increased", "Recent authentication configuration change"],
  },
  {
    id: "INC-1040",
    service: "notification-service",
    title: "Message delivery delays",
    environment: "Staging",
    severity: "Medium",
    repository: "notifications",
    commit: "Missing",
    confidence: 62,
    status: "Needs Review",
    time: "42 minutes ago",
    evidence: ["Queue processing delay", "Deployment commit information unavailable"],
  },
];

function App() {
  const [incidents, setIncidents] = useState(initialIncidents);
  const [selected, setSelected] = useState(initialIncidents[0]);
  const [filter, setFilter] = useState("All");

  const filtered = incidents.filter(
    (incident) => filter === "All" || incident.status === filter
  );

  function approveIncident(id) {
    setIncidents((current) =>
      current.map((incident) =>
        incident.id === id
          ? { ...incident, status: "Approved" }
          : incident
      )
    );
    setSelected((current) =>
      current.id === id ? { ...current, status: "Approved" } : current
    );
  }

  const critical = incidents.filter((i) => i.severity === "Critical").length;
  const pending = incidents.filter((i) => i.status === "Pending Approval").length;
  const review = incidents.filter((i) => i.status === "Needs Review").length;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">F</div>
          <div>
            <h2>Frigga Flow</h2>
            <span>Runtime intelligence</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <button className="nav-item active">▦ &nbsp; Overview</button>
        <button className="nav-item">◉ &nbsp; Incidents</button>
        <button className="nav-item">⌘ &nbsp; Investigation Tasks</button>
        <button className="nav-item">⇄ &nbsp; Repository Mapping</button>

        <div className="nav-label">SYSTEM</div>
        <button className="nav-item">◷ &nbsp; Activity History</button>
        <button className="nav-item">⚙ &nbsp; Settings</button>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>Development Mode</strong>
            <span>Sample incident data</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Overview</span>
            <h1>Incident Overview</h1>
          </div>
          <div className="top-right">
            <span className="environment-badge">● SYSTEM ONLINE</span>
            <div className="avatar">SA</div>
          </div>
        </header>

        <section className="welcome">
          <div>
            <h2>Runtime to code, connected.</h2>
            <p>Investigate runtime incidents, validate context and prepare developer handoffs.</p>
          </div>
          <div className="date-label">INCIDENT COMMAND CENTER</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Incidents</span>
            <strong>{incidents.length}</strong>
            <small>Across monitored services</small>
          </div>
          <div className="stat-card">
            <span>Critical Incidents</span>
            <strong className="red">{critical}</strong>
            <small>Require immediate attention</small>
          </div>
          <div className="stat-card">
            <span>Pending Approval</span>
            <strong className="orange">{pending}</strong>
            <small>Awaiting developer review</small>
          </div>
          <div className="stat-card">
            <span>Context Warnings</span>
            <strong className="yellow">{review}</strong>
            <small>Need additional verification</small>
          </div>
        </section>

        <section className="workspace-grid">
          <div className="panel incident-panel">
            <div className="panel-heading">
              <div>
                <h3>Runtime Incidents</h3>
                <p>Incoming events and investigation status</p>
              </div>
              <span className="live-label">● LIVE FEED</span>
            </div>

            <div className="filters">
              {["All", "Investigating", "Pending Approval", "Needs Review", "Approved"].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "filter active-filter" : "filter"}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="incident-list">
              {filtered.map((incident) => (
                <button
                  key={incident.id}
                  className={`incident-row ${selected.id === incident.id ? "selected-row" : ""}`}
                  onClick={() => setSelected(incident)}
                >
                  <div className={`severity-dot ${incident.severity.toLowerCase()}`}></div>
                  <div className="incident-info">
                    <strong>{incident.title}</strong>
                    <span>{incident.service} · {incident.id}</span>
                    <small>{incident.time}</small>
                  </div>
                  <span className="row-arrow">›</span>
                </button>
              ))}
              {filtered.length === 0 && <p className="empty-state">No incidents in this category.</p>}
            </div>
          </div>

          <div className="panel detail-panel">
            <div className="panel-heading">
              <div>
                <h3>Incident Details</h3>
                <p>Selected runtime event</p>
              </div>
              <span className="incident-id">{selected.id}</span>
            </div>

            <div className="detail-title">
              <span className={`severity-tag ${selected.severity.toLowerCase()}`}>
                {selected.severity}
              </span>
              <h2>{selected.title}</h2>
              <p>{selected.service} · {selected.environment}</p>
            </div>

            <div className="detail-section">
              <h4>REPOSITORY CONTEXT</h4>
              <div className="context-item">
                <span>Repository</span>
                <strong>{selected.repository}</strong>
              </div>
              <div className="context-item">
                <span>Deployment commit</span>
                <strong className={selected.commit === "Missing" ? "red" : ""}>{selected.commit}</strong>
              </div>
              <div className="context-item">
                <span>Mapping confidence</span>
                <strong>{selected.confidence}%</strong>
              </div>
            </div>

            <div className="detail-section">
              <h4>RUNTIME EVIDENCE</h4>
              {selected.evidence.map((item, index) => (
                <div className="evidence-item" key={index}>
                  <span>✓</span> {item}
                </div>
              ))}
            </div>

            <div className="detail-section">
              <h4>WORKFLOW STATUS</h4>
              <span className="status-tag">{selected.status}</span>
            </div>

            <button
              className="approve-button"
              disabled={selected.status === "Approved"}
              onClick={() => approveIncident(selected.id)}
            >
              {selected.status === "Approved" ? "✓ Approved" : "Approve Investigation"}
            </button>
            <p className="approval-note">Demo action only · No code changes or deployments are performed.</p>
          </div>
        </section>

        <footer>FRIGGA FLOW · DEVELOPMENT BUILD · v0.1.0</footer>
      </main>
    </div>
  );
}

export default App;
