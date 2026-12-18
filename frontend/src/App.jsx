
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const severityLabel = (value) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "Medium";

const statusLabel = (value) => {
  const labels = {
    open: "Needs Review",
    investigating: "Investigating",
    resolved: "Resolved",
    closed: "Closed",
    pending_approval: "Pending Approval",
    approved: "Approved",
    in_progress: "In Progress",
    completed: "Completed",
    rejected: "Rejected",
    not_verified: "Not Verified",
    verified: "Verified",
    unresolved: "Unresolved",
    monitoring: "Monitoring",
  };
  return labels[value] || value;
};

const getArray = (response) =>
  response?.data?.data ||
  response?.data?.mappings ||
  response?.data?.activities ||
  [];

function mapIncident(item) {
  return {
    id: item._id,
    incidentId: item.incidentId,
    service: item.service,
    title: item.title,
    description: item.description,
    environment: item.environment,
    severity: severityLabel(item.severity),
    repository: item.repository,
    commit: item.commitHash || "Missing",
    confidence: Math.round((item.mappingConfidence ?? 0) * 100),
    status: statusLabel(item.status),
    rawStatus: item.status,
    time: new Date(item.createdAt).toLocaleString(),
    evidence: item.evidence || [],
  };
}

const emptyMappingForm = {
  service: "",
  repository: "",
  defaultBranch: "main",
};

function App() {
  const [page, setPage] = useState("Overview");

  const [incidents, setIncidents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [activities, setActivities] = useState([]);

  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showMappingForm, setShowMappingForm] = useState(false);
  const [editingMapping, setEditingMapping] = useState(null);

  const [form, setForm] = useState({
    incidentId: "",
    title: "",
    description: "",
    severity: "medium",
    service: "",
    environment: "production",
    repository: "",
    commitHash: "",
    evidence: "",
    mappingConfidence: "0.8",
  });

  const [mappingForm, setMappingForm] = useState(emptyMappingForm);
  const [verificationForms, setVerificationForms] = useState({});

  async function loadData() {
    try {
      setError("");

      const [incidentResponse, taskResponse, mappingResponse, activityResponse] =
        await Promise.all([
          axios.get(`${API}/incidents`),
          axios.get(`${API}/tasks`),
          axios.get(`${API}/repository-mappings`),
          axios.get(`${API}/activity`),
        ]);

      const loadedIncidents = getArray(incidentResponse).map(mapIncident);

      setIncidents(loadedIncidents);
      setTasks(getArray(taskResponse));
      setMappings(getArray(mappingResponse));
      setActivities(getArray(activityResponse));

      setSelected((current) => {
        if (!current) return loadedIncidents[0] || null;
        return (
          loadedIncidents.find((item) => item.id === current.id) ||
          loadedIncidents[0] ||
          null
        );
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        `${incident.title} ${incident.service} ${incident.incidentId}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const task = tasks.find(
        (item) =>
          item.incident?._id === incident.id ||
          item.incident === incident.id
      );

      let matchesFilter = true;

      if (filter === "Investigating") {
        matchesFilter = incident.rawStatus === "investigating";
      } else if (filter === "Needs Review") {
        matchesFilter = incident.rawStatus === "open";
      } else if (filter === "Resolved") {
        matchesFilter = incident.rawStatus === "resolved";
      } else if (filter === "Pending Approval") {
        matchesFilter = task?.status === "pending_approval";
      } else if (filter === "Approved") {
        matchesFilter = task?.status === "approved";
      }

      return matchesSearch && matchesFilter;
    });
  }, [incidents, tasks, filter, search]);

  const critical = incidents.filter(
    (item) => item.severity === "Critical"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "pending_approval"
  ).length;

  const review = incidents.filter(
    (item) => item.confidence < 70 || item.commit === "Missing"
  ).length;

  const selectedTask = tasks.find(
    (task) =>
      task.incident?._id === selected?.id ||
      task.incident === selected?.id
  );

  function goTo(nextPage) {
    setPage(nextPage);
    setError("");
    setNotice("");
    loadData();
  }

  async function createIncident(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await axios.post(`${API}/incidents`, {
        ...form,
        mappingConfidence: Number(form.mappingConfidence),
        evidence: form.evidence
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      });

      setForm({
        incidentId: "",
        title: "",
        description: "",
        severity: "medium",
        service: "",
        environment: "production",
        repository: "",
        commitHash: "",
        evidence: "",
        mappingConfidence: "0.8",
      });

      setShowForm(false);
      setNotice("Incident successfully created.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create incident.");
    } finally {
      setSaving(false);
    }
  }

  async function approveIncident() {
    if (!selected) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (!selectedTask) {
        await axios.post(`${API}/tasks`, {
          incident: selected.id,
          title: `Investigate: ${selected.title}`,
          description:
            `Investigate ${selected.service}. Review runtime evidence, ` +
            `repository context and deployment commit before making code changes.`,
        });

        setNotice("Investigation task created.");
      } else if (selectedTask.status === "pending_approval") {
        await axios.patch(`${API}/tasks/${selectedTask._id}`, {
          status: "approved",
        });

        setNotice("Investigation task approved.");
      }

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update investigation task."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateTask(task, status) {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await axios.patch(`${API}/tasks/${task._id}`, { status });
      setNotice(`Task updated: ${statusLabel(status)}.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update task.");
    } finally {
      setSaving(false);
    }
  }

  function updateVerificationField(taskId, field, value) {
    setVerificationForms((current) => ({
      ...current,
      [taskId]: {
        status: current[taskId]?.status || "verified",
        summary: current[taskId]?.summary || "",
        evidence: current[taskId]?.evidence || "",
        [field]: value,
      },
    }));
  }

  async function recordVerification(task) {
    const current = verificationForms[task._id] || {
      status:
        task.verification?.status &&
        task.verification.status !== "not_verified"
          ? task.verification.status
          : "verified",
      summary: task.verification?.summary || "",
      evidence: (task.verification?.evidence || []).join("\n"),
    };

    if (!current.summary.trim()) {
      setError("Add a verification summary before saving.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await axios.patch(`${API}/tasks/${task._id}/verification`, {
        status: current.status,
        summary: current.summary.trim(),
        evidence: current.evidence
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      });

      setNotice("Verification feedback saved.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save verification feedback."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveMapping(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingMapping) {
        await axios.patch(
          `${API}/repository-mappings/${editingMapping._id}`,
          mappingForm
        );
        setNotice("Repository mapping updated.");
      } else {
        await axios.post(`${API}/repository-mappings`, mappingForm);
        setNotice("Repository mapping created.");
      }

      setMappingForm(emptyMappingForm);
      setEditingMapping(null);
      setShowMappingForm(false);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save repository mapping."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditMapping(mapping) {
    setEditingMapping(mapping);
    setMappingForm({
      service: mapping.service,
      repository: mapping.repository,
      defaultBranch: mapping.defaultBranch || "main",
    });
    setShowMappingForm(true);
  }

  async function deleteMapping(mapping) {
    if (!window.confirm(`Delete mapping for ${mapping.service}?`)) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await axios.delete(`${API}/repository-mappings/${mapping._id}`);
      setNotice("Repository mapping deleted.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete mapping."
      );
    } finally {
      setSaving(false);
    }
  }

  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "Incidents", icon: "◉" },
    { name: "Investigation Tasks", icon: "⌘" },
    { name: "Repository Mapping", icon: "⇄" },
    { name: "Activity History", icon: "◷" },
  ];

  function renderIncidentDetails() {
    if (!selected) {
      return <p className="empty-state">Select an incident to view details.</p>;
    }

    return (
      <>
        <div className="panel-heading">
          <div>
            <h3>Incident Details</h3>
            <p>Selected runtime event</p>
          </div>
          <span className="incident-id">{selected.incidentId}</span>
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
            <strong className={selected.commit === "Missing" ? "red" : ""}>
              {selected.commit}
            </strong>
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
          {selected.evidence.length === 0 && (
            <p>No runtime evidence provided.</p>
          )}
        </div>

        <div className="detail-section">
          <h4>WORKFLOW STATUS</h4>
          <span className="status-tag">
            {selectedTask
              ? statusLabel(selectedTask.status)
              : selected.status}
          </span>
        </div>

        <button
          className="approve-button"
          disabled={
            saving ||
            ["approved", "in_progress", "completed", "rejected"].includes(
              selectedTask?.status
            )
          }
          onClick={approveIncident}
        >
          {saving
            ? "Processing..."
            : !selectedTask
              ? "Create Investigation Task"
              : selectedTask.status === "pending_approval"
                ? "Approve Investigation"
                : statusLabel(selectedTask.status)}
        </button>

        <p className="approval-note">
          Human approval required · No code changes or deployments are performed.
        </p>
      </>
    );
  }

  function renderOverview() {
    return (
      <>
        <section className="welcome">
          <div>
            <h2>Runtime to code, connected.</h2>
            <p>
              Investigate runtime incidents, validate context and prepare
              developer handoffs.
            </p>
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

            <div style={{ padding: "12px 0" }}>
              <button
                className="approve-button"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? "Cancel" : "+ Create Incident"}
              </button>
              <button
                className="filter"
                onClick={loadData}
                style={{ marginLeft: 8 }}
              >
                ↻ Refresh
              </button>
            </div>

            {showForm && (
              <form
                onSubmit={createIncident}
                style={{ display: "grid", gap: 10, padding: "12px 0" }}
              >
                {[
                  ["incidentId", "Incident ID", "INC-1001"],
                  ["title", "Title", "Elevated API latency"],
                  ["service", "Service", "payment-service"],
                  ["repository", "Repository", "owner/repository"],
                  ["commitHash", "Commit hash", "abc123"],
                ].map(([key, label, placeholder]) => (
                  <label key={key} style={{ display: "grid", gap: 5 }}>
                    {label}
                    <input
                      required={key !== "commitHash"}
                      value={form[key]}
                      placeholder={placeholder}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  </label>
                ))}

                <label style={{ display: "grid", gap: 5 }}>
                  Description
                  <textarea
                    required
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </label>

                <label style={{ display: "grid", gap: 5 }}>
                  Severity
                  <select
                    value={form.severity}
                    onChange={(e) =>
                      setForm({ ...form, severity: e.target.value })
                    }
                  >
                    {["low", "medium", "high", "critical"].map((value) => (
                      <option key={value} value={value}>
                        {severityLabel(value)}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: "grid", gap: 5 }}>
                  Environment
                  <select
                    value={form.environment}
                    onChange={(e) =>
                      setForm({ ...form, environment: e.target.value })
                    }
                  >
                    <option value="production">Production</option>
                    <option value="staging">Staging</option>
                    <option value="development">Development</option>
                  </select>
                </label>

                <label style={{ display: "grid", gap: 5 }}>
                  Runtime evidence (one item per line)
                  <textarea
                    value={form.evidence}
                    onChange={(e) =>
                      setForm({ ...form, evidence: e.target.value })
                    }
                  />
                </label>

                <button className="approve-button" type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Save Incident"}
                </button>
              </form>
            )}

            <input
              placeholder="Search incidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", marginBottom: 12 }}
            />

            <div className="filters">
              {["All", "Investigating", "Pending Approval", "Needs Review", "Approved", "Resolved"].map((item) => (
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
              {loading ? (
                <p className="empty-state">Loading incidents...</p>
              ) : filtered.map((incident) => (
                <button
                  key={incident.id}
                  className={`incident-row ${selected?.id === incident.id ? "selected-row" : ""}`}
                  onClick={() => setSelected(incident)}
                >
                  <div className={`severity-dot ${incident.severity.toLowerCase()}`}></div>
                  <div className="incident-info">
                    <strong>{incident.title}</strong>
                    <span>{incident.service} · {incident.incidentId}</span>
                    <small>{incident.time}</small>
                  </div>
                  <span className="row-arrow">›</span>
                </button>
              ))}

              {!loading && filtered.length === 0 && (
                <p className="empty-state">No incidents in this category.</p>
              )}
            </div>
          </div>

          <div className="panel detail-panel">
            {renderIncidentDetails()}
          </div>
        </section>
      </>
    );
  }

  function renderIncidents() {
    return (
      <section className="panel" style={{ padding: 20 }}>
        <div className="panel-heading">
          <div>
            <h3>Runtime Incidents</h3>
            <p>All incidents received and processed by Frigga Flow</p>
          </div>
          <button className="filter" onClick={loadData}>↻ Refresh</button>
        </div>

        <input
          placeholder="Search by incident, service or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", margin: "16px 0" }}
        />

        {incidents.length === 0 ? (
          <p className="empty-state">No incidents recorded.</p>
        ) : (
          <div className="incident-list">
            {incidents.filter((item) =>
              `${item.title} ${item.service} ${item.incidentId}`
                .toLowerCase()
                .includes(search.toLowerCase())
            ).map((incident) => (
              <button
                className="incident-row"
                key={incident.id}
                onClick={() => {
                  setSelected(incident);
                  setPage("Overview");
                }}
              >
                <div className={`severity-dot ${incident.severity.toLowerCase()}`} />
                <div className="incident-info">
                  <strong>{incident.title}</strong>
                  <span>{incident.service} · {incident.incidentId}</span>
                  <small>{incident.repository} · {incident.confidence}% confidence</small>
                </div>
                <span className="status-tag">{incident.status}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  async function copyCodeZeroHandoff(task) {
    const incident =
      typeof task.incident === "object" ? task.incident : {};
    const investigation = task.investigation || {};

    const handoff = {
      product: "Frigga Flow",
      integration: "CodeZero-ready (simulated)",
      incident: {
        id: incident.incidentId || "Unknown",
        title: incident.title || task.title,
        service: incident.service || "Unknown",
        repository: incident.repository || "Unknown",
        commit: incident.commitHash || "Unknown",
        severity: incident.severity || "Unknown",
      },
      investigation: {
        summary: investigation.summary || "No report available",
        hypotheses: investigation.hypotheses || [],
        recommendedChecks: investigation.recommendedChecks || [],
        evidence: investigation.evidence || incident.evidence || [],
        missingContext: investigation.missingContext || [],
      },
      verification: task.verification || { status: "not_verified" },
      instructions: [
        "Review the supplied runtime evidence.",
        "Verify investigation hypotheses against repository code.",
        "Identify relevant files and potential changes.",
        "Run appropriate tests before proposing a fix.",
        "Do not merge or deploy without human approval.",
      ],
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(handoff, null, 2));
      setNotice("CodeZero handoff copied successfully.");
      setError("");
    } catch {
      setError("Unable to copy handoff. Check browser clipboard permissions.");
    }
  }

  function renderTasks() {
    return (
      <section className="panel" style={{ padding: 20 }}>
        <div className="panel-heading">
          <div>
            <h3>Investigation Tasks</h3>
            <p>Automated investigation reports and developer handoffs</p>
          </div>
          <button className="filter" onClick={loadData}>↻ Refresh</button>
        </div>

        {tasks.length === 0 ? (
          <p className="empty-state">No investigation tasks created yet.</p>
        ) : (
          <div className="incident-list">
            {tasks.map((task) => {
              const incident =
                typeof task.incident === "object" ? task.incident : {};
              const report = task.investigation || {};
              const hypotheses = report.hypotheses || [];
              const checks = report.recommendedChecks || [];
              const evidence = report.evidence || incident.evidence || [];
              const warnings = report.missingContext || [];

              return (
                <article
                  key={task._id}
                  className="incident-row"
                  style={{ display: "block", padding: 18, marginBottom: 14 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div className="incident-info">
                      <strong>{task.title}</strong>
                      <span>Incident: {incident.incidentId || "Unknown"}</span>
                      <small>
                        {incident.service || "Unknown service"} · {incident.repository || "Repository unavailable"}
                      </small>
                      <small>Deployment commit: {incident.commitHash || "Missing"}</small>
                    </div>
                    <span className="status-tag">{statusLabel(task.status)}</span>
                  </div>

                  <div
                    style={{
                      marginTop: 18,
                      padding: 14,
                      borderRadius: 8,
                      background: "rgba(100, 130, 160, 0.08)",
                    }}
                  >
                    <h4>INVESTIGATION SUMMARY</h4>
                    <p>{report.summary || task.description}</p>
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <h4>POTENTIAL ROOT CAUSES</h4>
                    {hypotheses.length === 0 ? (
                      <p className="empty-state">No structured hypotheses available for this task.</p>
                    ) : (
                      hypotheses.map((item, index) => (
                        <div
                          key={index}
                          style={{
                            padding: 12,
                            marginTop: 8,
                            border: "1px solid rgba(130,150,170,0.2)",
                            borderRadius: 8,
                          }}
                        >
                          <strong>{index + 1}. {item.cause}</strong>
                          <p>{item.reasoning}</p>
                          <small>Confidence: {item.confidence}</small>
                        </div>
                      ))
                    )}
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <h4>RECOMMENDED CHECKS</h4>
                    {checks.length === 0 ? (
                      <p>No recommended checks available.</p>
                    ) : (
                      checks.map((check, index) => (
                        <label
                          key={index}
                          style={{
                            display: "flex",
                            gap: 10,
                            alignItems: "flex-start",
                            marginTop: 10,
                            cursor: "pointer",
                          }}
                        >
                          <input type="checkbox" />
                          <span>{check}</span>
                        </label>
                      ))
                    )}
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <h4>RUNTIME EVIDENCE</h4>
                    {evidence.length === 0 ? (
                      <p>No runtime evidence provided.</p>
                    ) : (
                      evidence.map((item, index) => (
                        <div key={index} className="evidence-item">
                          <span>✓</span> {item}
                        </div>
                      ))
                    )}
                  </div>

                  {warnings.length > 0 && (
                    <div
                      style={{
                        marginTop: 18,
                        padding: 12,
                        borderRadius: 8,
                        border: "1px solid rgba(230,170,70,0.4)",
                      }}
                    >
                      <h4>CONTEXT WARNINGS</h4>
                      {warnings.map((warning, index) => (
                        <p key={index}>⚠ {warning}</p>
                      ))}
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
                    {task.status === "pending_approval" && (
                      <>
                        <button
                          className="approve-button"
                          disabled={saving}
                          onClick={() => updateTask(task, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="filter"
                          disabled={saving}
                          onClick={() => updateTask(task, "rejected")}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {task.status === "approved" && (
                      <button
                        className="approve-button"
                        disabled={saving}
                        onClick={() => updateTask(task, "in_progress")}
                      >
                        Start Investigation
                      </button>
                    )}

                    {task.status === "in_progress" && (
                      <button
                        className="approve-button"
                        disabled={saving}
                        onClick={() => updateTask(task, "completed")}
                      >
                        Mark Completed
                      </button>
                    )}

                    <button
                      className="filter"
                      onClick={() => copyCodeZeroHandoff(task)}
                    >
                      Copy CodeZero Handoff
                    </button>
                  </div>

                  {task.status === "completed" && (() => {
                    const savedVerification = task.verification || {};
                    const formValues = verificationForms[task._id] || {
                      status:
                        savedVerification.status &&
                        savedVerification.status !== "not_verified"
                          ? savedVerification.status
                          : "verified",
                      summary: savedVerification.summary || "",
                      evidence: (savedVerification.evidence || []).join("\n"),
                    };

                    return (
                      <div
                        style={{
                          marginTop: 20,
                          padding: 16,
                          borderRadius: 8,
                          border: "1px solid rgba(100, 160, 190, 0.35)",
                          background: "rgba(100, 130, 160, 0.06)",
                        }}
                      >
                        <h4>POST-INVESTIGATION VERIFICATION</h4>
                        <p>
                          Task completion does not mean the incident is resolved.
                          Record the observed outcome separately.
                        </p>

                        {savedVerification.status &&
                          savedVerification.status !== "not_verified" && (
                            <div
                              style={{
                                margin: "12px 0",
                                padding: 12,
                                borderRadius: 6,
                                background: "rgba(100, 130, 160, 0.08)",
                              }}
                            >
                              <strong>
                                Saved outcome: {statusLabel(savedVerification.status)}
                              </strong>
                              <p>{savedVerification.summary}</p>
                              {savedVerification.verifiedAt && (
                                <small>
                                  Recorded:{" "}
                                  {new Date(savedVerification.verifiedAt).toLocaleString()}
                                </small>
                              )}
                              {(savedVerification.evidence || []).map((item, index) => (
                                <div className="evidence-item" key={index}>
                                  <span>✓</span> {item}
                                </div>
                              ))}
                            </div>
                          )}

                        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                          <label style={{ display: "grid", gap: 5 }}>
                            Verification outcome
                            <select
                              value={formValues.status}
                              onChange={(event) =>
                                updateVerificationField(
                                  task._id,
                                  "status",
                                  event.target.value
                                )
                              }
                            >
                              <option value="verified">
                                Verified — issue appears resolved
                              </option>
                              <option value="unresolved">
                                Unresolved — issue persists
                              </option>
                              <option value="monitoring">
                                Monitoring — further observation needed
                              </option>
                            </select>
                          </label>

                          <label style={{ display: "grid", gap: 5 }}>
                            Verification summary
                            <textarea
                              required
                              rows={3}
                              value={formValues.summary}
                              placeholder="Describe what was observed after the investigation..."
                              onChange={(event) =>
                                updateVerificationField(
                                  task._id,
                                  "summary",
                                  event.target.value
                                )
                              }
                            />
                          </label>

                          <label style={{ display: "grid", gap: 5 }}>
                            Supporting evidence (one item per line)
                            <textarea
                              rows={3}
                              value={formValues.evidence}
                              placeholder={"Error rate returned to baseline\nLatency remained stable"}
                              onChange={(event) =>
                                updateVerificationField(
                                  task._id,
                                  "evidence",
                                  event.target.value
                                )
                              }
                            />
                          </label>

                          <div>
                            <button
                              className="approve-button"
                              disabled={saving || !formValues.summary.trim()}
                              onClick={() => recordVerification(task)}
                            >
                              {saving
                                ? "Saving..."
                                : savedVerification.status &&
                                    savedVerification.status !== "not_verified"
                                  ? "Update Verification"
                                  : "Save Verification"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <p className="approval-note">
                    CodeZero integration simulated · Human verification required · No automatic code changes.
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  function renderMappings() {
    return (
      <section className="panel" style={{ padding: 20 }}>
        <div className="panel-heading">
          <div>
            <h3>Repository Mapping</h3>
            <p>Verified service-to-repository relationships</p>
          </div>
          <button
            className="approve-button"
            onClick={() => {
              setEditingMapping(null);
              setMappingForm(emptyMappingForm);
              setShowMappingForm(!showMappingForm);
            }}
          >
            {showMappingForm ? "Cancel" : "+ Add Mapping"}
          </button>
        </div>

        {showMappingForm && (
          <form
            onSubmit={saveMapping}
            style={{ display: "grid", gap: 12, padding: "20px 0" }}
          >
            <label style={{ display: "grid", gap: 5 }}>
              Service name
              <input
                required
                placeholder="payment-service"
                value={mappingForm.service}
                onChange={(e) =>
                  setMappingForm({ ...mappingForm, service: e.target.value })
                }
              />
            </label>

            <label style={{ display: "grid", gap: 5 }}>
              Repository
              <input
                required
                placeholder="owner/repository"
                value={mappingForm.repository}
                onChange={(e) =>
                  setMappingForm({ ...mappingForm, repository: e.target.value })
                }
              />
            </label>

            <label style={{ display: "grid", gap: 5 }}>
              Default branch
              <input
                required
                value={mappingForm.defaultBranch}
                onChange={(e) =>
                  setMappingForm({
                    ...mappingForm,
                    defaultBranch: e.target.value,
                  })
                }
              />
            </label>

            <button className="approve-button" type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingMapping
                  ? "Update Mapping"
                  : "Save Mapping"}
            </button>
          </form>
        )}

        <div className="incident-list">
          {mappings.length === 0 ? (
            <p className="empty-state">No repository mappings configured.</p>
          ) : (
            mappings.map((mapping) => (
              <div
                className="incident-row"
                key={mapping._id}
                style={{ display: "flex", alignItems: "center", gap: 12 }}
              >
                <div className="incident-info">
                  <strong>{mapping.service}</strong>
                  <span>{mapping.repository}</span>
                  <small>Default branch: {mapping.defaultBranch || "main"}</small>
                  <small>Stored mapping · MongoDB</small>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    className="filter"
                    disabled={saving}
                    onClick={() => startEditMapping(mapping)}
                  >
                    Edit
                  </button>
                  <button
                    className="filter"
                    disabled={saving}
                    onClick={() => deleteMapping(mapping)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    );
  }

  function renderActivity() {
    return (
      <section className="panel" style={{ padding: 20 }}>
        <div className="panel-heading">
          <div>
            <h3>Activity History</h3>
            <p>Recorded system and developer actions</p>
          </div>
          <button className="filter" onClick={loadData}>↻ Refresh</button>
        </div>

        {activities.length === 0 ? (
          <p className="empty-state">No activity recorded yet.</p>
        ) : (
          <div className="incident-list">
            {activities.map((activity) => (
              <div className="incident-row" key={activity._id}>
                <div className="incident-info">
                  <strong>{activity.message}</strong>
                  <span>{activity.action} · {activity.entityType}</span>
                  <small>
                    {activity.createdAt
                      ? new Date(activity.createdAt).toLocaleString()
                      : "Time unavailable"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  const pageTitles = {
    Overview: "Incident Overview",
    Incidents: "Runtime Incidents",
    "Investigation Tasks": "Investigation Tasks",
    "Repository Mapping": "Repository Mapping",
    "Activity History": "Activity History",
  };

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

        {navigation.slice(0, 4).map((item) => (
          <button
            key={item.name}
            className={page === item.name ? "nav-item active" : "nav-item"}
            onClick={() => goTo(item.name)}
          >
            {item.icon} &nbsp; {item.name}
          </button>
        ))}

        <div className="nav-label">SYSTEM</div>

        <button
          className={page === "Activity History" ? "nav-item active" : "nav-item"}
          onClick={() => goTo("Activity History")}
        >
          ◷ &nbsp; Activity History
        </button>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>Development Mode</strong>
            <span>MongoDB connected · Live API</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / {page}</span>
            <h1>{pageTitles[page]}</h1>
          </div>
          <div className="top-right">
            <span className="environment-badge">● SYSTEM ONLINE</span>
            <div className="avatar">SA</div>
          </div>
        </header>

        {error && (
          <div role="alert" style={{ color: "#ff7777", padding: "12px 0" }}>
            {error}
          </div>
        )}

        {notice && (
          <div role="status" style={{ color: "#67d9a0", padding: "12px 0" }}>
            {notice}
          </div>
        )}

        {loading ? (
          <p className="empty-state">Loading Frigga Flow...</p>
        ) : (
          <>
            {page === "Overview" && renderOverview()}
            {page === "Incidents" && renderIncidents()}
            {page === "Investigation Tasks" && renderTasks()}
            {page === "Repository Mapping" && renderMappings()}
            {page === "Activity History" && renderActivity()}
          </>
        )}

        <footer>FRIGGA FLOW · DEVELOPMENT BUILD · v0.3.0</footer>
      </main>
    </div>
  );
}

export default App;
