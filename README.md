# Frigga Flow
### Runtime-to-Code Context Orchestration for Intelligent Incident Investigation

**Bridge the gap between production incidents and the code that may have caused them.**

[![GitHub](https://img.shields.io/badge/GitHub-Frigga--Flow-black?logo=github)](https://github.com/AnnanSaad/Frigga-Flow)
[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/Backend-TypeScript-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)](https://www.mongodb.com/)

---

## The Problem

Modern software systems generate enormous amounts of runtime information: incidents, logs, metrics, deployment events, and application errors.

However, understanding an incident often requires developers to manually connect several disconnected pieces of information:

- What happened in production?
- Which service and environment were affected?
- Which repository and deployment commit are associated with the incident?
- What changed in the source code?
- Could those changes explain the observed symptoms?
- What should a developer investigate next?

This fragmentation increases investigation effort and makes it harder to move from detecting an issue to understanding its possible cause.

**Frigga Flow addresses this problem by connecting runtime incident context with repository and source-code intelligence in a structured investigation workflow.**

## The Solution

Frigga Flow is a runtime-to-code context orchestration platform that transforms incoming runtime events into structured, evidence-backed developer investigations.

Rather than simply displaying alerts, it builds an investigation context around each incident, examines associated code changes, generates root-cause hypotheses, recommends diagnostic checks, and prepares a developer handoff.

Its central principle:

> Runtime symptoms should be investigated alongside the code, deployment context, and evidence that may explain them.

## Architecture

```mermaid
flowchart TD
    A["Runtime Events / Webhooks"] --> B["Incident Ingestion API"]
    B --> C["Context Enrichment"]
    C --> D["Repository and Commit Intelligence"]
    D --> E["Source Code Inspection"]
    E --> F["Investigation Engine"]
    F --> G["Root-Cause Hypotheses"]
    F --> H["Recommended Diagnostic Checks"]
    G --> I["Human Review and Approval"]
    H --> I
    I --> J["Developer Handoff"]
    J --> K["Post-Investigation Verification"]
    K --> L["Activity History"]
    B --> M[("MongoDB")]
    C --> M
    F --> M
    I --> M
    K --> M
```

## How It Works

### 1. Runtime Intelligence
Accepts runtime events through an API and captures incident information such as:

- Incident identifiers and descriptions.
- Affected services.
- Environment information.
- Runtime symptoms and evidence.
- Associated repository and deployment commit.

### 2. Context Enrichment
Builds a structured context around the incident, connecting service information, repository mappings, deployment references, and available evidence.

### 3. Repository Intelligence
Inspects the associated GitHub repository and deployment commit to retrieve relevant code-change information.

The system examines changed files and source-code context to help identify potentially relevant changes.

### 4. Intelligent Investigation
The investigation engine correlates available runtime symptoms with repository and code context.

It produces:

- Root-cause hypotheses.
- Confidence assessments.
- Supporting evidence.
- Recommended diagnostic checks.
- Context warnings when available information is incomplete.

Importantly, a correlation is not automatically treated as proof of causation.

### 5. Human Approval
Investigation tasks move through a controlled lifecycle:

`Pending Approval → Approved → In Progress → Completed`

Developers retain control over investigation decisions.

### 6. Developer Handoff
Prepares structured JSON containing investigation context, findings, hypotheses, evidence, and recommended checks.

The handoff is designed for CodeZero-oriented workflows. The current implementation generates a CodeZero-ready JSON payload; it does not claim a live CodeZero API integration.

### 7. Post-Investigation Verification
After an investigation is completed, developers can record:

- Verification outcome.
- Investigation summary.
- Supporting evidence.
- Verification timestamp.

The recorded result is persisted and reflected in the activity history.

## Key Engineering Features

| Capability | Implementation |
|---|---|
| Runtime event ingestion | Express REST API |
| Persistent incident storage | MongoDB and Mongoose |
| Context enrichment | Dedicated context intelligence service |
| Repository inspection | GitHub commit and source-code intelligence |
| Code-change analysis | Dedicated code-change analyzer |
| Investigation generation | Hypothesis and diagnostic-check engine |
| Task lifecycle | Approval-controlled state transitions |
| Verification | Persisted post-investigation feedback |
| Auditability | Activity history |
| Developer handoff | Structured JSON export |
| Dashboard | React-based operational interface |

## Technology Stack

**Frontend**
- React 19
- Vite
- JavaScript
- Axios
- Lucide React

**Backend**
- Node.js
- Express 5
- TypeScript
- Zod
- Mongoose

**Database**
- MongoDB Atlas

**Developer Tools**
- Git and GitHub
- npm
- Jest
- Supertest

## Project Structure

```text
Frigga-Flow/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── package.json
│   └── index.html
│
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AnnanSaad/Frigga-Flow.git
cd Frigga-Flow
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Never commit your `.env` file or expose database credentials.

### 3. Start the backend

```bash
npm run dev
```

The API runs at:

`http://localhost:5000`

Health endpoint:

`http://localhost:5000/api/health`

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in your terminal.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/incidents` | Retrieve incidents |
| POST | `/api/incidents` | Create an incident |
| POST | `/api/runtime/webhook` | Receive runtime events |
| GET | `/api/tasks` | Retrieve investigation tasks |
| POST | `/api/tasks` | Create an investigation task |
| PATCH | `/api/tasks/:id` | Update task lifecycle |
| PATCH | `/api/tasks/:id/verification` | Record investigation verification |
| GET | `/api/activity` | Retrieve activity history |
| GET/POST | `/api/repository-mappings` | Manage repository mappings |

## Engineering Principles

### Evidence before assumptions
Hypotheses should be evaluated against available runtime and code evidence. Missing context should be surfaced rather than hidden.

### Human-in-the-loop decisions
Developers retain control over approvals and investigation outcomes.

### Separation of investigation and execution
Frigga Flow prepares investigations and developer handoffs. It does not automatically modify source code, merge pull requests, or deploy changes.

### Traceability
Incident updates, task transitions, and verification outcomes are recorded to support an auditable workflow.

### Modular architecture
Ingestion, context enrichment, repository intelligence, investigation, and task management are separated into dedicated backend components.

## Technical Foundations and Further Reading

Frigga Flow explores engineering problems connected to established disciplines in Site Reliability Engineering, observability, distributed systems, and source-control intelligence.

These references provide the technical foundation for the problem this project addresses.

**1. Site Reliability Engineering — Google**

- [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — Monitoring latency, traffic, errors, and saturation.
- [The Site Reliability Workbook](https://sre.google/workbook/) — Practical reliability engineering and operational practices.
- [Incident Response](https://sre.google/workbook/incident-response/) — Incident management, coordination, and response workflows.
- [Monitoring](https://sre.google/workbook/monitoring/) — Using monitoring data to investigate production problems.

**2. OpenTelemetry — Observability**

- [Observability Primer](https://opentelemetry.io/docs/concepts/observability-primer/) — Observability fundamentals.
- [Distributed Tracing](https://opentelemetry.io/docs/concepts/signals/traces/) — Understanding request execution across services.
- [Metrics](https://opentelemetry.io/docs/concepts/signals/metrics/) — Measuring system behavior.
- [Logs](https://opentelemetry.io/docs/concepts/signals/logs/) — Structured runtime event information.

**3. GitHub — Source Code Intelligence**

- [GitHub REST API: Commits](https://docs.github.com/en/rest/commits/commits) — Retrieving commit information.
- [GitHub REST API: Repository Contents](https://docs.github.com/en/rest/repos/contents) — Accessing repository files.
- [GitHub Webhooks](https://docs.github.com/en/webhooks) — Event-driven repository integrations.

These resources explain the operational and technical concepts behind Frigga Flow. They are references, not claims that Frigga Flow implements every capability described in them.

## Current Implementation Scope

Frigga Flow is an actively developed engineering prototype.

The following distinctions are important:

- Runtime events can be submitted through the implemented API; a full production telemetry collection agent is not included.
- GitHub commit and source inspection are implemented for the tested repository workflow.
- Investigation findings are generated from available context and should be reviewed by a developer.
- CodeZero handoff is currently a generated JSON workflow, not a verified live integration.
- Vörr AI integration is not represented as a live production integration.
- No automatic code modifications, merges, or deployments are performed.
- Automated Jest test coverage remains a future improvement.

## Future Roadmap

- OpenTelemetry-native ingestion for traces, metrics, and logs.
- Deeper deployment and commit correlation.
- More sophisticated cross-service dependency analysis.
- Historical incident pattern analysis.
- Investigation quality evaluation and feedback loops.
- Expanded automated testing and integration coverage.
- Production-grade authentication, authorization, and observability.

## Why Frigga Flow?

The goal is not to create another incident dashboard.

It is to reduce the distance between:

**Something went wrong → What changed? → Where should we investigate? → What evidence supports the diagnosis? → What should the developer do next?**

Frigga Flow brings these steps into one structured workflow, combining runtime context, repository intelligence, investigation reasoning, and human-controlled verification.

---

## Author

**Syed Saaduddin**

Software Engineer | Backend Systems | APIs | AI/ML

- GitHub: [@AnnanSaad](https://github.com/AnnanSaad)
- LinkedIn: [Syed Saaduddin](https://linkedin.com/in/syed-saaduddin-05300b31b)

---

*Built as an exploration of runtime intelligence, source-code context orchestration, and developer-centric incident investigation.*
