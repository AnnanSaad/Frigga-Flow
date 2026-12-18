# Frigga Flow

**Runtime-to-Code Context Orchestration for Intelligent Incident Investigation**

Bridge the gap between production incidents and the code that may have caused them.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Backend-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

**Live application:** https://frigga-flow.vercel.app/  
**Backend health:** https://frigga-flow.onrender.com/api/health  
**GitHub repository:** https://github.com/AnnanSaad/Frigga-Flow

> **Project status:** Actively developed engineering prototype. Frigga Flow demonstrates a structured incident-investigation workflow. It is not a complete production observability or automated remediation platform.

---

## Table of Contents

1. Overview
2. The Problem
3. The Solution
4. Alignment with Frigga Cloud
5. How Frigga Flow Can Benefit Frigga
6. System Architecture
7. How It Works
8. Key Capabilities
9. Technology Stack
10. Project Structure
11. Getting Started
12. API Overview
13. Engineering Principles
14. Implementation Boundaries
15. Testing and Verification
16. Future Integration with CodeZero
17. Technical Foundations and Documentation
18. Roadmap
19. Author

---

## 1. Overview

Modern applications produce a continuous stream of runtime signals: incidents, errors, logs, metrics, deployment events, and service-health changes.

Diagnosing an incident often means manually connecting those signals to the affected service, repository, deployment commit, and source-code changes.

**Frigga Flow** explores a more connected workflow. It accepts runtime incident information, enriches it with repository and commit context, analyzes available code-change information, and prepares an evidence-oriented investigation for a developer to review.

The goal is to make the path from an operational symptom to a useful developer investigation more structured and traceable.

## 2. The Problem

During incident investigation, developers may need to answer several questions across disconnected tools:

- What happened in production?
- Which service and environment were affected?
- Which repository and deployment commit are associated with the incident?
- What changed in the source code?
- Could those changes explain the observed symptoms?
- What should be investigated next?

This fragmentation increases investigation effort and makes it difficult to move from detecting a problem to understanding its possible cause.

## 3. The Solution

Frigga Flow connects runtime incident context with repository and source-code intelligence in one investigation workflow.

Instead of treating an alert as a complete diagnosis, the application builds a context around the incident, examines available repository information, generates root-cause hypotheses, recommends diagnostic checks, and prepares a structured developer handoff.

**Core principle:** Runtime symptoms should be investigated alongside the code, deployment context, and evidence that may explain them.

## 4. Alignment with Frigga Cloud

Frigga Cloud's official documentation describes a connected incident-investigation workflow involving its Vörr and CodeZero products.

The documentation identifies an important separation of responsibilities:

- **Vörr** provides information about the running system through connected observability, cloud, error-tracking, and CI/CD tools.
- **CodeZero** provides code intelligence across repositories, including code search, history, dependencies, and a controlled plan for implementing and verifying changes.
- **Developers** review evidence, make decisions, approve plans, and retain control over production changes.

Frigga Flow explores the engineering workflow between these two areas: transforming runtime incident information into structured repository-aware investigations.

### Relevant official Frigga Cloud documentation

**1. Debug a Production Error**

The documentation explains the challenge of connecting metrics, errors, traces, deployments, and source-code changes to identify a possible cause.

It describes how Vörr investigates the running system and how CodeZero takes the investigation into the code, prepares a fix plan, and supports verification.

Documentation: [Debug a Production Error](https://www.frigga.cloud/docs/use-cases/debug-a-production-error)

**2. From Incident to Fix**

This guide explains the broader incident lifecycle, including identifying affected services, understanding dependencies, building an incident timeline, investigating causes, and preparing a permanent fix.

It also explains the separate responsibilities of the incident-management tool, Vörr, CodeZero, and the engineering team.

Documentation: [From Incident to Fix](https://www.frigga.cloud/docs/use-cases/incident-to-fix)

**3. Monitor Service Health**

This guide discusses monitoring coverage, service health, observability sources, service mapping, and identifying problems before they become larger incidents.

Documentation: [Monitor Service Health](https://www.frigga.cloud/docs/use-cases/monitor-service-health)

**4. Investigate Deployments and CI Failures**

This guide explains how deployment information, CI/CD failures, configuration changes, and source-code context can be used to investigate failed or problematic deployments.

Documentation: [Investigate Deployments and CI Failures](https://frigga.cloud/docs/use-cases/investigate-a-failed-deploy)

**5. CodeZero — AI Engineering Workspace**

Frigga's CodeZero documentation describes its repository intelligence, cross-repository context, Git history, and AI-assisted engineering workflows.

Documentation: [CodeZero](https://www.frigga.cloud/codezero)

These references describe Frigga Cloud's documented product capabilities. Frigga Flow does not claim to implement or replace the complete functionality of Vörr or CodeZero.

## 5. How Frigga Flow Can Benefit Frigga

Frigga Flow is an independent engineering prototype exploring how runtime incident information can be converted into structured, actionable developer investigations.

It could provide a useful foundation for further experimentation around Frigga's documented incident-to-code workflow.

### 5.1 A structured investigation layer

Frigga Flow demonstrates how an incoming incident can be transformed into a structured investigation containing:

- Incident and service information
- Repository and commit references
- Code-change context
- Root-cause hypotheses
- Confidence assessments
- Supporting evidence
- Recommended diagnostic checks

This provides a structured representation of an investigation instead of leaving developers with only an alert or an unstructured description.

### 5.2 Connecting runtime symptoms with code context

The prototype demonstrates a workflow that associates incident information with repository mappings and GitHub commit inspection.

This could be explored further alongside Vörr's runtime intelligence and CodeZero's repository intelligence.

### 5.3 Human-controlled investigation

The project implements approval-controlled task transitions and persisted verification outcomes.

This aligns with the principle that engineering decisions should remain under developer control rather than treating an AI-generated hypothesis as a confirmed diagnosis.

### 5.4 A foundation for future CodeZero workflows

The generated investigation handoff provides a starting point for a future integration with CodeZero.

Instead of manually reconstructing the investigation context, a future integration could transfer the relevant incident information, repository references, evidence, and diagnostic findings into a CodeZero-oriented workflow.

### 5.5 An experimentation platform

The project provides an independent MERN implementation that can be used to explore:

- Incident-to-investigation workflow design
- Repository and commit context enrichment
- Evidence-oriented investigation generation
- Approval and verification workflows
- Structured handoffs between runtime and code intelligence

**The intended value:** Explore how Frigga's runtime intelligence and code intelligence could work together through a more structured incident-investigation experience.

---

## 6. System Architecture

The following diagram represents the implemented application flow at a high level.

```mermaid
flowchart TB
    A["Runtime event / incident"] --> B["Express REST API"]
    B --> C["Validation and error handling"]
    C --> D["Incident and runtime orchestration"]
    D --> E["Context enrichment"]
    E --> F["Repository mapping"]
    F --> G["GitHub commit and source inspection"]
    G --> H["Code-change analysis"]
    H --> I["Investigation engine"]
    I --> J["Hypotheses, confidence, evidence and checks"]
    J --> K["Human approval and task workflow"]
    K --> L["Developer handoff JSON"]
    K --> M["Post-investigation verification"]
    D --> N[("MongoDB Atlas")]
    E --> N
    K --> N
    M --> N
    N --> O["Activity history"]
    J --> P["React dashboard"]
    K --> P
    M --> P
    O --> P
```

### Deployment Architecture

```mermaid
flowchart LR
    U["User's browser"] --> V["React + Vite frontend<br/>Vercel"]
    V -->|HTTPS API requests| R["Node.js + Express API<br/>Render"]
    R -->|Mongoose connection| M[("MongoDB Atlas<br/>Mumbai region")]
    R -->|Repository / commit inspection| G["GitHub API"]
```

The frontend and backend are deployed separately. The backend connects to MongoDB Atlas and uses GitHub repository information for the tested commit-inspection workflow.

## 7. How It Works

### 7.1 Runtime Intelligence

Runtime events can be submitted through an API. The application captures incident information such as:

- Incident identifier and description
- Affected service
- Environment
- Runtime symptoms and available evidence
- Associated repository and deployment commit

### 7.2 Context Enrichment

The application builds a structured context around the incident by connecting service information, repository mappings, deployment references, and available evidence.

### 7.3 Repository Intelligence

For the tested repository workflow, Frigga Flow inspects the associated GitHub repository and commit to retrieve relevant code-change information.

It examines changed files and available source-code context to help identify changes that may be relevant to the incident.

### 7.4 Intelligent Investigation

The investigation engine correlates the available runtime symptoms with repository and code context.

It produces:

- Root-cause hypotheses
- Confidence assessments
- Supporting evidence
- Recommended diagnostic checks
- Context warnings when information is incomplete

A correlation is not automatically treated as proof of causation. Findings are intended to guide developer investigation, not replace it.

### 7.5 Human Approval and Task Lifecycle

Investigation tasks follow a controlled lifecycle:

```mermaid
stateDiagram-v2
    [*] --> PendingApproval
    PendingApproval --> Approved: Approve
    PendingApproval --> Rejected: Reject
    Approved --> InProgress: Start investigation
    InProgress --> Completed: Complete investigation
    Completed --> [*]
```

Developers retain control over investigation decisions and task progression.

### 7.6 Developer Handoff

The application prepares structured JSON containing investigation context, findings, hypotheses, evidence, and recommended checks.

The generated payload is labelled **CodeZero-ready (simulated)**. It is a handoff artifact for a CodeZero-oriented workflow, not a live CodeZero API integration.

### 7.7 Post-Investigation Verification

After an investigation, developers can record:

- Verification outcome (`verified`, `unresolved`, or `monitoring`)
- Investigation summary
- Supporting evidence
- Verification timestamp

The result is persisted and reflected in the activity history.

## 8. Key Capabilities

| Capability | Implementation |
|---|---|
| Runtime event ingestion | Express REST API and runtime webhook |
| Incident management | Incident creation, retrieval, and persistence |
| Persistent storage | MongoDB Atlas with Mongoose models |
| Context enrichment | Dedicated context-intelligence service |
| Repository mapping | Service-to-repository mapping workflow |
| Repository inspection | GitHub commit and source inspection |
| Code-change analysis | Dedicated code-change analyzer |
| Investigation generation | Hypotheses, confidence, evidence, and diagnostic checks |
| Task lifecycle | Approval-controlled state transitions |
| Verification | Persisted post-investigation feedback |
| Auditability | Activity history |
| Developer handoff | Structured JSON export |
| Dashboard | React-based operational interface |

### Dashboard Areas

- **Overview** — incident and workflow summary
- **Incidents** — incident list and incident details
- **Investigation Tasks** — hypotheses, evidence, recommended checks, and task actions
- **Repository Mapping** — service-to-repository associations
- **Activity History** — recorded workflow activity

## 9. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, Axios, Lucide React |
| Backend | Node.js, Express 5, TypeScript |
| Validation | Zod |
| Database | MongoDB Atlas, Mongoose |
| Repository intelligence | GitHub API |
| Deployment | Vercel (frontend), Render (backend) |
| Development tools | Git, GitHub, npm |
| Testing tools | TypeScript compiler, frontend build tooling; Jest and Supertest are listed as development dependencies |

## 10. Project Structure

```text
Frigga-Flow/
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
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── package.json
│   └── index.html
└── .gitignore
```

The backend separates routing, validation, persistence, and service-level investigation logic. The frontend provides the dashboard and workflow controls.

## 11. Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/AnnanSaad/Frigga-Flow.git
cd Frigga-Flow
```

### Step 2: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Do not commit `.env` files or expose database credentials.

### Step 3: Start the Backend

```bash
npm run dev
```

The API runs at:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/api/health
```

### Step 4: Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal.

### Production Environment Configuration

The deployed frontend uses the backend API base URL:

```env
VITE_API_URL=https://frigga-flow.onrender.com/api
```

The backend uses the deployed frontend origin for CORS:

```env
FRONTEND_URL=https://frigga-flow.vercel.app
```

Set production environment variables in the hosting providers' dashboards. Do not place secrets in source control.

> The free Render service may spin down when idle. Its first request after inactivity can take longer while the service starts.

## 12. API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | API health check |
| `GET` | `/api/incidents` | Retrieve incidents |
| `POST` | `/api/incidents` | Create an incident |
| `POST` | `/api/runtime/webhook` | Receive runtime events |
| `GET` | `/api/tasks` | Retrieve investigation tasks |
| `POST` | `/api/tasks` | Create an investigation task |
| `PATCH` | `/api/tasks/:id` | Update task lifecycle |
| `PATCH` | `/api/tasks/:id/verification` | Record investigation verification |
| `GET` | `/api/activity` | Retrieve activity history |
| `GET` / `POST` | `/api/repository-mappings` | Retrieve or create repository mappings |

## 13. Engineering Principles

**Evidence before assumptions**  
Hypotheses should be evaluated against available runtime and code evidence. Missing context should be surfaced rather than hidden.

**Human-in-the-loop decisions**  
Developers retain control over approvals, investigation progression, and verification outcomes.

**Separation of investigation and execution**  
Frigga Flow prepares investigations and developer handoffs. It does not automatically modify source code, merge pull requests, or deploy changes.

**Traceability**  
Incident updates, task transitions, and verification outcomes are recorded to support an auditable workflow.

**Modular architecture**  
Ingestion, context enrichment, repository intelligence, investigation, and task management are separated into dedicated backend components.

## 14. Implementation Boundaries

Frigga Flow is an actively developed engineering prototype. The following distinctions are intentional:

- Runtime events can be submitted through the implemented API; a full production telemetry collection agent is not included.
- GitHub commit and source inspection are implemented for the tested repository workflow.
- Investigation findings are generated from the available context and should be reviewed by a developer.
- CodeZero handoff is currently a generated JSON workflow, not a verified live integration.
- Vörr AI integration is not represented as a live production integration.
- No automatic code modifications, merges, or deployments are performed.
- Recommended-check controls in the current interface are guidance for the investigation workflow; they should not be interpreted as a fully automated diagnostic runner.
- Production-grade authentication, authorization, and continuous telemetry collection are not included.

### Code0 Assessment Note

The Code0 VS Code extension (`frigga.code0`) was installed and evaluated during development. Its usage quota was exceeded before substantive Code0-assisted code generation, debugging, refactoring, or test creation could be completed.

This README does not claim that those activities were performed with Code0.

## 15. Testing and Verification

The following development checks and manual workflow verifications were performed:

- Backend TypeScript check: `npx tsc --noEmit` — passed.
- Frontend production build: `npm run build` — passed.
- Backend health endpoint checked after deployment.
- MongoDB connection confirmed in Render deployment logs.
- Runtime webhook workflow exercised.
- GitHub commit-inspection workflow exercised.
- Investigation task lifecycle manually checked.
- Verification data persistence and Activity History manually checked.
- Deployed frontend-to-backend connectivity manually checked.

**Automated test coverage:** A complete Jest/Supertest test suite has not yet been implemented. Running `npm test` did not find a test suite. Automated coverage is part of the roadmap; the checks above should not be interpreted as a passing automated test suite.

## 16. Future Integration with CodeZero

One of the most promising directions for Frigga Flow is a deeper integration with **CodeZero**.

Frigga's official documentation describes how Vörr investigates the running system while CodeZero investigates repositories, understands code relationships, and prepares controlled implementation plans.

Frigga Flow could evolve into a structured bridge between incident context and CodeZero's code intelligence.

### Proposed Future Workflow

```mermaid
flowchart TB
    A["Runtime incident"] --> B["Vörr: Runtime investigation"]
    B --> C["Metrics, logs, traces, errors and deployment context"]
    C --> D["Frigga Flow: Investigation orchestration"]
    D --> E["Repository and commit context"]
    E --> F["Evidence and root-cause hypotheses"]
    F --> G["Structured investigation handoff"]
    G --> H["CodeZero: Repository intelligence"]
    H --> I["Cross-repository analysis and code history"]
    I --> J["Proposed fix plan"]
    J --> K{"Developer approval"}
    K -->|Approved| L["AI coding agent executes planned changes"]
    K -->|Rejected| M["Revise investigation or plan"]
    L --> N["Run verification commands and tests"]
    N --> O["Developer reviews changes"]
    O --> P["Deployment through existing CI/CD"]
    P --> Q["Vörr: Post-deployment verification"]
    Q --> R["Frigga Flow: Record investigation outcome"]
```

*This is a proposed future architecture, not the current implementation.*

### Potential Integration Stages

**Stage 1 — Structured Context Transfer**

Transfer the investigation context generated by Frigga Flow into a CodeZero-compatible workflow.

The payload could include:

- Incident identifier and description
- Affected service and environment
- Repository and commit references
- Relevant changed files
- Investigation hypotheses and confidence
- Supporting evidence
- Recommended diagnostic checks

**Stage 2 — CodeZero Repository Intelligence**

Use CodeZero to investigate the relevant repositories, inspect code history, identify callers and dependencies, and validate the hypotheses against actual source-code context.

**Stage 3 — AI-Assisted Fix Planning**

Generate a proposed implementation plan containing:

- Suspected source-code changes
- Repositories and files involved
- Potential impact on dependent services
- Reproduction steps
- Tests and verification commands

The plan would remain subject to developer review and approval.

**Stage 4 — Controlled Code Execution**

After approval, a compatible coding agent could execute the approved plan within the defined repository scope.

The resulting changes would be tested and reviewed by the developer. Frigga Flow would not independently bypass CodeZero's approval controls.

**Stage 5 — Post-Deployment Verification**

After deployment, runtime information could be checked again through Vörr to determine whether the original symptoms have improved or disappeared.

The outcome could then be recorded in Frigga Flow's verification and activity-history workflow.

### Long-Term Vision

The long-term opportunity is a more connected incident-to-resolution experience:

**Detect → Investigate → Understand → Plan → Approve → Implement → Verify**

By combining runtime intelligence, repository intelligence, structured investigation context, and human-approved execution, this proposed integration could reduce manual context switching and help developers move from an incident to a verified fix more efficiently.

The goal is not to replace Vörr or CodeZero. It is to explore how an orchestration layer could connect their capabilities into a more continuous workflow.

## 17. Technical Foundations and Documentation

Frigga Flow explores engineering problems connected to Site Reliability Engineering, observability, distributed systems, and source-control intelligence.

### Frigga Cloud

- [Debug a Production Error](https://www.frigga.cloud/docs/use-cases/debug-a-production-error)
- [From Incident to Fix](https://www.frigga.cloud/docs/use-cases/incident-to-fix)
- [Monitor Service Health](https://www.frigga.cloud/docs/use-cases/monitor-service-health)
- [Investigate Deployments and CI Failures](https://frigga.cloud/docs/use-cases/investigate-a-failed-deploy)
- [CodeZero — AI Engineering Workspace](https://www.frigga.cloud/codezero)

### Site Reliability Engineering

- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [The Site Reliability Workbook](https://sre.google/workbook/table-of-contents/)
- [Incident Management Guide](https://sre.google/sre-book/managing-incidents/)

### OpenTelemetry and Observability

- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)
- [Observability Primer](https://opentelemetry.io/docs/concepts/observability-primer/)
- [Distributed Tracing](https://opentelemetry.io/docs/concepts/signals/traces/)
- [Metrics](https://opentelemetry.io/docs/concepts/signals/metrics/)
- [Logs](https://opentelemetry.io/docs/concepts/signals/logs/)

### GitHub Source-Code Intelligence

- [GitHub REST API — Commits](https://docs.github.com/en/rest/commits/commits)
- [GitHub REST API — Repository Contents](https://docs.github.com/en/rest/repos/contents)
- [GitHub Webhooks](https://docs.github.com/en/webhooks)

These references provide technical background and describe external product capabilities. They are not claims that every referenced capability is implemented in Frigga Flow.

## 18. Roadmap

- OpenTelemetry-native ingestion for traces, metrics, and logs
- Deeper deployment and commit correlation
- More sophisticated cross-service dependency analysis
- Historical incident-pattern analysis
- Investigation quality evaluation and feedback loops
- Expanded automated testing and integration coverage
- Exploration of a CodeZero-compatible structured handoff
- Potential CodeZero integration for repository analysis and approved fix planning
- Post-deployment verification through connected runtime intelligence
- Production-grade authentication, authorization, and observability

## 19. Why Frigga Flow?

The goal is not to create another incident dashboard. It is to reduce the distance between:

**Something went wrong → What changed? → Where should we investigate? → What evidence supports the diagnosis? → What should the developer do next?**

Frigga Flow brings these steps into one structured workflow, combining runtime context, repository intelligence, investigation reasoning, and human-controlled verification.

---

## Author

**Syed Saaduddin**  
Software Engineer | Backend Systems | APIs | AI/ML

- GitHub: [@AnnanSaad](https://github.com/AnnanSaad)
- LinkedIn: [Syed Saaduddin](https://www.linkedin.com/in/syed-saaduddin-05300b31b/)
- Project repository: [AnnanSaad/Frigga-Flow](https://github.com/AnnanSaad/Frigga-Flow)
- Live application: [frigga-flow.vercel.app](https://frigga-flow.vercel.app/)

Built as an exploration of runtime intelligence, source-code context orchestration, and developer-centric incident investigation.
