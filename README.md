<div align="center">FRIGGA FLOW
From production signal to code-level investigation.
An evidence-first runtime-to-code investigation prototype.
<p>
  <a href="https://frigga-flow.vercel.app/"><strong>Live application ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://frigga-flow.onrender.com/api/health">API health ↗</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/AnnanSaad/Frigga-Flow">Source repository ↗</a>
</p><img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827">
<img alt="Node.js" src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white">
<img alt="Express" src="https://img.shields.io/badge/Express-5-111827?logo=express&logoColor=white">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Backend-3178C6?logo=typescript&logoColor=white">
<img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white">
<img alt="Deployment" src="https://img.shields.io/badge/Deployment-Vercel%20%2B%20Render-111827">


The engineering question: when production behaviour changes, how do we move from something is wrong to here is the code context, the evidence, the next check, and a human-approved path forward?
</div>01 / Why this exists
A production alert is a symptom, not an explanation.

A latency spike may be visible in one dashboard, an exception in another, a deployment in a CI system, and the code that introduced the behaviour in a repository. Before an engineer can act, they have to reconstruct the relationship between those facts.

That investigation commonly requires answering:
Question	Context an engineer needs
What happened?	Runtime symptom, time window, logs, traces and errors
Where did it happen?	Service, environment, workspace and dependencies
What changed?	Deployment, revision, commit and configuration
Where is the relevant code?	Repository, file, function, callers and history
How strong is the explanation?	Evidence, provenance, confidence and missing context
What happens next?	Reproduction, diagnostic checks, approval and verification
When those facts are scattered, responders spend valuable time switching tools and rebuilding context. A plausible recent commit can also become a premature root-cause conclusion.

Frigga Flow explores a structured context handoff from runtime incident to code investigation. It records what is known, connects it to available repository and commit information, produces investigation leads, and keeps the next decisions visible to a developer.
<div align="center">SIGNAL → CONTEXT → INVESTIGATION → HUMAN REVIEW → VERIFICATION
Do not turn an alert into an assumption. Turn it into an evidence-backed investigation.
</div>02 / The Frigga product context
This project was shaped by Frigga Cloud Labs' public documentation, particularly its production-debugging and incident-to-fix workflows. The documentation describes two complementary products with distinct responsibilities.
<table>
<tr>
<td width="50%" valign="top">Vörr — operational context
Vörr helps investigate the running system using connected sources such as observability, error tracking, cloud and CI/CD tools.

The documented workflow brings together signals such as metrics, errors, logs, traces, alerts, deployments, dependencies and service context. Results depend on the organisation's connected sources and service mappings.
</td>
<td width="50%" valign="top">CodeZero — code context and controlled change
CodeZero helps investigate the code across repositories: code paths, history, configuration, callers and dependencies.

Its workflow supports a plan with named scope and verification commands. A human reviews and approves the plan before a coding agent carries out the planned work.
</td>
</tr>
</table>The handoff described by Frigga
Frigga's Debug a production error guide explains the split: Vörr investigates the running system; CodeZero investigates the code and carries the change. The products are separate, and engineers carry findings between them—for example, the service, deploy, repository and file identified during runtime investigation.

The From incident to fix guide makes the responsibility boundary explicit: the incident tool coordinates the incident, the team chooses mitigations, Vörr provides sourced operational answers, and CodeZero supports the permanent code fix through an approved plan.

The specific problem Frigga Flow explores is the structure and continuity of that handoff. Can the incident context, repository mapping, inspected commit, code-change observations, evidence and next checks be represented as one traceable investigation record?
Scope: Frigga Flow is an independent technical-assessment prototype. It is not an official Frigga product. It does not reproduce Vörr, replace CodeZero, access Frigga's private systems, or claim a live integration with either product.

Frigga's own documentation
- Debug a production error — runtime signals, deployments, code paths, dependencies and investigation.
- From incident to fix — incident responsibilities and the Vörr-to-CodeZero handoff.
- Investigate deployments and CI failures — deployment and pipeline context.
- How CodeZero works — CodeZero workflow.
- CodeZero documentation · VS Code extension
03 / Frigga Flow at a glance
The application is organised around an incident record and its investigation task.
1 · INGEST	2 · ENRICH	3 · INSPECT
Receive a runtime event through an API.	Resolve service-to-repository context and associate the available commit.	Inspect available GitHub commit and changed-file context.
Output: incident record	Output: enriched context	Output: code-change context
4 · INVESTIGATE	5 · REVIEW	6 · VERIFY
Generate hypotheses, confidence, evidence, checks and context warnings.	Human approves, rejects or progresses the investigation task.	Persist the outcome, summary and evidence in the activity trail.
Output: investigation report	Output: controlled task state	Output: verification record
System architecture

<details>
<summary>View the Mermaid source diagram</summary>```mermaid
flowchart TB
    R["Runtime event / webhook"] --> API["Express API"]
    API --> V["Validation + controllers"]
    V --> INC["Incident and context services"]
    INC --> DB[("MongoDB / Mongoose")]
    INC --> MAP["Service ↔ repository mapping"]
    INC --> GH["GitHub commit inspection"]
    MAP --> ENG["Investigation engine"]
    GH --> ENG
    ENG --> H["Hypotheses + confidence"]
    ENG --> E["Evidence + context warnings"]
    ENG --> C["Recommended diagnostic checks"]
    H --> HUMAN["Human review"]
    E --> HUMAN
    C --> HUMAN
    HUMAN --> TASK["Approval-controlled task lifecycle"]
    TASK --> HANDOFF["CodeZero-oriented JSON export"]
    TASK --> VERIFY["Persisted verification"]
    VERIFY --> ACT["Activity history"]
    DB --> UI["React dashboard"]
    TASK --> DB
    VERIFY --> DB
    ACT --> UI
    HANDOFF --> UI
```
</details>04 / What is implemented
Product area	Implemented behaviour
Operational dashboard	Incident, task, approval and context-warning summaries
Incident management	Persisted incident retrieval and display
Runtime ingestion	Express endpoint for runtime webhook events
Repository mapping	Service-to-repository mapping API
Commit intelligence	GitHub commit and changed-file inspection in the tested workflow
Code-change analysis	Dedicated analysis of available changed-file/source context
Investigation engine	Hypotheses, confidence assessments, evidence and diagnostic checks
Context quality	Warnings for missing or uncertain information
Human-in-the-loop workflow	Approval, rejection and task state transitions
Verification	Persisted outcome, summary, evidence and timestamp
Activity history	Recorded workflow activity
Developer handoff	Copyable structured JSON payload
Example: a deliberately cautious investigation
The deployed demonstration includes incident FRIGGA-FINAL-001.
Attribute	Demonstration data
Incident	Payment API latency spike
Service / environment	payment-api / production
Associated repository	AnnanSaad/RazorSync
Inspected commit	3a39b51bdca3983d5ffb9fd9dfb7ca09f637d863
Runtime evidence	API timeout and high request latency
The inspected commit changed a frontend file. The system does not treat that fact as proof that the change caused a payment API latency spike. It reports the relationship cautiously, with low confidence and further diagnostic checks.

This is an important design choice: a commit near an incident is a candidate for investigation, not proof of causation. The system should expose weak evidence and missing context rather than disguise them with a confident-sounding answer.
05 / CodeZero: where it fits
Intended workflow
The handoff is designed to make the transition into CodeZero more deliberate. A developer can:
1. Review the incident, affected service, environment and runtime evidence in Frigga Flow.
2. Copy the generated investigation JSON.
3. Carry the incident, repository, commit, changed-file and symptom context into a CodeZero session.
4. Use CodeZero to inspect repository structure, code paths, history, configuration and dependencies.
5. Ask the coding agent to prepare a scoped plan with a reproduction and verification commands.
6. Review the plan and approve it before implementation.
7. Inspect the verification results and decide whether the fix is ready.
This follows the separation in Frigga's documentation: Vörr helps answer questions about the running system; CodeZero helps answer questions about the code and carry an approved change. Frigga Flow structures context for a manual handoff between those activities.
Actual Code0 use during this assessment
The Code0 VS Code extension was installed and evaluated. Its AI usage quota was exhausted during development, preventing continued AI-assisted work through the extension.

For accuracy:
- Code0 did not generate the Frigga Flow implementation.
- I do not attribute debugging, refactoring or test results to Code0.
- Frigga Flow does not send data to a live CodeZero API.
- The CodeZero-oriented JSON is generated by Frigga Flow and copied manually.
The implementation and checks described here were carried out independently. This is documented explicitly rather than presenting an intended integration as a completed one.
06 / Screenshots
Add screenshots captured from the deployed application to this repository under screenshots/. Use the actual committed filenames below when embedding them.
Dashboard	Incident details
screenshots/dashboard.png	screenshots/incident-details.png
Investigation task	Activity history
screenshots/investigation.png	screenshots/activity-history.png
Example after adding the real image files:
![Frigga Flow dashboard](screenshots/dashboard.png)
07 / Engineering design
Backend structure
backend/
└── src/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── schemas/
    ├── services/
    └── server.ts
The backend separates HTTP routing/controllers, validation, persistence and domain services. Dedicated services cover activity recording, runtime orchestration, context intelligence, repository intelligence, code-change analysis and investigation generation.
Frontend structure
frontend/
└── src/
    └── App.jsx
The React interface provides views for the overview, incidents, investigation tasks, repository mappings and activity history.
Technology
Layer	Technologies
Frontend	React 19, Vite, JavaScript, Axios, Lucide React
Backend	Node.js, Express 5, TypeScript
Validation	Zod
Persistence	MongoDB Atlas, Mongoose
Source intelligence	GitHub commit/source inspection workflow
Deployment	Vercel (frontend), Render (backend)
Development	Git, GitHub, npm, VS Code
API surface
Method	Endpoint	Purpose
GET	/api/health	Health check
GET	/api/incidents	Retrieve incidents
POST	/api/incidents	Create an incident
POST	/api/runtime/webhook	Receive runtime events
GET	/api/tasks	Retrieve investigation tasks
POST	/api/tasks	Create an investigation task
PATCH	/api/tasks/:id	Update task lifecycle
PATCH	/api/tasks/:id/verification	Persist verification
GET	/api/activity	Retrieve activity history
GET / POST	/api/repository-mappings	Retrieve or create repository mappings
08 / Run locally
Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git
1. Clone
git clone https://github.com/AnnanSaad/Frigga-Flow.git
cd Frigga-Flow
2. Configure and run the backend
cd backend
npm install
Create backend/.env:
PORT=5000
MONGODB_URI=your_mongodb_connection_string
Start the API:
npm run dev
The API should be available at http://localhost:5000. Check http://localhost:5000/api/health.
3. Configure and run the frontend
Open a second terminal:
cd frontend
npm install
If required, create frontend/.env:
VITE_API_URL=http://localhost:5000/api
Start Vite:
npm run dev
Open the local URL printed by Vite.

Security: never commit .env files, database credentials or API tokens.
09 / Verification performed
The following checks were carried out during development:
Check	Result
Backend TypeScript check (npx tsc --noEmit)	Passed
Frontend production build (npm run build)	Passed
Deployed backend health endpoint	Checked
MongoDB connection	Confirmed in deployment logs
Runtime webhook with sample incident context	Exercised
GitHub commit inspection workflow	Exercised
Task approval and lifecycle transitions	Exercised
Verification persistence	Checked
Activity history persistence	Checked
Deployed frontend against backend	Opened and checked
Automated testing limitation: a complete automated Jest/Supertest suite has not been completed. The results above are manual workflow checks and build/type checks; they are not a claim of passing automated test coverage.
10 / What this could mean for Frigga
Frigga's documentation identifies a real workflow boundary: operational evidence is investigated through Vörr; code paths, history, dependencies and approved changes are investigated through CodeZero. Engineers carry findings between the two.

Frigga Flow explores whether that handoff can be made more structured and auditable.
Potential value	How this direction could help
Less repeated context gathering	Carry service, environment, repository, commit and runtime evidence together
More inspectable reasoning	Separate source evidence from hypotheses and expose missing context
More actionable handoff	Give a developer a consistent incident summary to use in CodeZero
Human-controlled execution	Keep investigation approval and verification visible
Learning from outcomes	Use recorded verification to evaluate investigation usefulness
These are potential benefits, not measured outcomes. The current prototype does not establish a quantified reduction in MTTR or a production integration with Frigga's products.
If I joined Frigga: a practical engineering plan
I would first learn the existing architecture, product boundaries, interfaces and team conventions. I would then work with the team on a small, measurable improvement:
1. Define the contract: agree on a versioned incident-context and handoff schema with provenance.
2. Prove reliability: add automated API and workflow tests for ingestion, repository mapping, task transitions and verification.
3. Improve correlation: strengthen service, deployment and commit association while keeping confidence and uncertainty explicit.
4. Integrate through supported interfaces: explore a CodeZero handoff only after confirming the product's intended extension points.
5. Measure usefulness: validate the workflow against permissioned incident scenarios and measure whether it reduces context-reconstruction effort.
I would not build a parallel capability or bypass an existing product boundary before understanding what Frigga already has.
11 / Why I am a strong fit
I approached this assessment as an engineering problem, not simply a request to build a dashboard. The prototype brought together API design, data modelling, runtime event handling, repository inspection, investigation reasoning, state transitions, persistence, frontend integration and deployment.

The engineering choices I wanted to demonstrate were:
- Systems thinking: connect runtime, repository and workflow context rather than treating each screen as an isolated feature.
- Backend fundamentals: structure APIs, validation, persistence and domain logic into maintainable components.
- Evidence-led reasoning: distinguish observed facts from inferred hypotheses and make uncertainty visible.
- Ownership: take the application from local development through database connection and deployed frontend/backend.
- Engineering judgement: document what is incomplete instead of claiming a live integration, automated coverage or production capability that does not exist.
- Learning mindset: use Frigga's public documentation to understand product boundaries and shape a prototype around a real workflow.
I cannot claim to be the only candidate who can do this work. What I can demonstrate is how I approach an unfamiliar engineering problem: understand the product, identify a concrete gap, build a working slice, verify it, explain its trade-offs and identify the next measurable improvement.

That is the contribution I would aim to bring to Frigga as a Software Developer Intern.
<div align="center">Built by Syed Saaduddin
Software Engineer · Backend Systems · APIs · AI/ML

GitHub · LinkedIn

Independent technical assessment project — runtime-to-code context orchestration.
</div>
