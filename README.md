Frigga Flow
Runtime-to-Code Context Orchestration for Evidence-Guided Incident Investigation
Frigga Flow is a MERN-based engineering prototype that connects runtime incident information with repository and commit context, then turns that context into a structured investigation workflow for developers.
When something goes wrong in production, how can an engineer move from a runtime symptom to the relevant service, repository, code change, investigation evidence and next action—with human review throughout?

Live application: https://frigga-flow.vercel.app/
Backend health: https://frigga-flow.onrender.com/api/health
Source code: https://github.com/AnnanSaad/Frigga-Flow
1. The problem
Production incidents rarely explain their own causes. An alert may report elevated latency or failed requests, while the explanation may involve a recent code change, a configuration difference, a dependency, or an interaction between services.

An engineer investigating the incident may need to piece together several separate sources of information:
- What happened, and what symptoms were observed?
- Which service and environment were affected?
- Which repository and deployment commit are associated with that service?
- What changed in the relevant commit?
- Are those changes plausibly related to the observed symptoms?
- What evidence supports or weakens each explanation?
- What should the engineer inspect or verify next?
When this context is fragmented, responders spend time switching tools, locating repositories, reconstructing change history and manually recording investigation findings. A plausible recent change can also be mistaken for a proven cause when the evidence is incomplete.

Frigga Flow explores a structured way to bring these pieces of context together. It does not claim that temporal proximity or a code change proves causation. It surfaces evidence, confidence and context gaps so that an engineer can make the decision.
2. Alignment with Frigga's documented problem and products
This project was informed by Frigga Cloud Labs' public product documentation, especially its guides for investigating production errors and moving from an incident to a fix.

Frigga's documentation describes two complementary parts of the engineering workflow:
Vörr: understand the running system
In Frigga's documented workflow, Vörr helps an engineer or responder investigate the operational side: observability signals, errors, traces, deployments, dependencies and service context from connected sources. Its answers are associated with source and environment information.
CodeZero (Code0): understand and change the code
CodeZero is Frigga's VS Code engineering workspace. Its documented workflow is Understand → Plan → Build:
1. Understand repositories, code structure, feature paths, dependencies and Git history.
2. Prepare a plan with tasks and scope for review.
3. Let a supported coding agent execute work within the approved plan.
CodeZero works alongside a coding agent; it is not itself a replacement for Claude Code, Codex, GitHub Copilot or Cursor. Frigga's documentation also describes human approval and controls around planned changes.
The workflow gap this project explores
Frigga's incident-to-fix documentation describes Vörr and CodeZero as separate products with distinct responsibilities. Findings are carried between the runtime investigation and code investigation workflows; they are not presented as one automatic product integration.

Frigga Flow explores the orchestration layer between those activities: represent the incident, service, environment, repository, commit, runtime evidence and code-change findings in one investigation record, then prepare a structured handoff that a developer can use in a CodeZero-oriented workflow.

Scope clarification: Frigga Flow is an independent assessment prototype. It is not an official Frigga product, does not connect to Frigga's private systems, and does not implement a live Vörr or CodeZero API integration.

Official references:
- Frigga: From incident to fix
- Frigga: Debug a production error
- Frigga: How CodeZero works
- Frigga: CodeZero guides
- CodeZero on the Visual Studio Marketplace
3. What Frigga Flow does
Frigga Flow accepts runtime incident information, enriches it with repository and commit context, generates an investigation report, and provides a human-controlled task workflow.
End-to-end flow
1. Runtime event ingestion
   Receive an incident or runtime event through the Express API. The event can include an incident identifier, description, service, environment, runtime evidence, repository and commit reference.
2. Context enrichment
   Resolve the available service and repository mapping, associate the incident with a repository and deployment commit, and record missing or uncertain context.
3. Repository and commit intelligence
   Inspect the associated GitHub commit and retrieve available changed-file and source-code information for the tested repository workflow.
4. Investigation generation
   Correlate the runtime symptoms with the available code-change context. Generate hypotheses, confidence assessments, supporting evidence, recommended diagnostic checks and context warnings.
5. Human review and task lifecycle
   A developer reviews the investigation and controls whether the task is approved, rejected, started or completed.
6. Developer handoff
   Export a structured JSON payload containing incident context, findings, hypotheses and recommended checks. The current payload is CodeZero-ready in format only; it is not sent automatically to CodeZero.
7. Post-investigation verification
   Record an outcome, summary and supporting evidence. Persist the verification result and reflect it in the activity history.
Design principles
- Evidence before assumptions: show the available evidence and missing context.
- Correlation is not causation: hypotheses are investigation leads, not definitive root-cause claims.
- Human approval: developers retain control over investigation decisions.
- Separate investigation from execution: the prototype does not modify source code, merge pull requests or deploy changes.
- Traceability: task transitions and verification outcomes are recorded.
4. Implemented features
Area	Current implementation
Dashboard	Incident, task, approval and context-warning summaries
Incident management	Retrieve and display persisted incidents
Runtime ingestion	REST endpoint for runtime webhook events
Repository mapping	Create and retrieve service-to-repository mappings
Commit intelligence	Inspect GitHub commit information and changed files in the tested workflow
Code-change analysis	Analyze available changed-file and source context
Investigation engine	Generate hypotheses, confidence, evidence and diagnostic checks
Context quality	Surface warnings when important context is missing or uncertain
Task workflow	Approval-controlled task status transitions
Verification	Persist outcome, summary, evidence and timestamp
Activity history	Record workflow activity
Developer handoff	Copy/export structured JSON for a CodeZero-oriented workflow
Example investigation
The deployed demonstration includes an incident identified as FRIGGA-FINAL-001:
- Incident: Payment API latency spike
- Service: payment-api
- Environment: production
- Associated repository: AnnanSaad/RazorSync
- Commit inspected: 3a39b51bdca3983d5ffb9fd9dfb7ca09f637d863
- Runtime evidence: API timeout and high request latency
The inspected commit changed a frontend file. That change is not automatically treated as the cause of a payment API latency incident. The investigation surfaces the available relationship cautiously, with a low-confidence assessment and additional checks. This example demonstrates why evidence quality and uncertainty need to be visible in an incident workflow.
5. How Code0 fits into this project
Code0 (CodeZero) is central to the intended developer handoff, but the distinction between the product's documented capabilities and this prototype's implementation matters.
Intended workflow with CodeZero
A developer could use the Frigga Flow investigation output as starting context for a CodeZero investigation:
1. Review the incident, affected service, environment and runtime evidence in Frigga Flow.
2. Copy the generated handoff JSON.
3. Use the incident, repository, commit, changed-file and symptom context when asking questions in CodeZero.
4. Use CodeZero's repository context, code graph, feature mapping and Git history to inspect the relevant implementation and dependencies.
5. Prepare and review a plan in CodeZero.
6. Approve the plan before the coding agent performs implementation work.
7. Run the relevant verification commands and assess the result.
This is a manual handoff workflow in the current prototype. Frigga Flow does not invoke CodeZero, submit prompts to it, approve plans or execute code changes.
Code0 usage during this assessment
The Code0 VS Code extension was installed and evaluated as part of the assessment workflow. During development, the extension's AI usage quota was exhausted, which prevented continued AI-assisted work through the extension. Therefore, Code0 was not responsible for generating the project's implementation, and this README does not attribute code changes or test results to it.

The project still uses a CodeZero-oriented handoff concept: it structures incident and repository findings into JSON that can be manually carried into a CodeZero investigation. The application, APIs, database behavior and deployment were implemented and independently checked as described below.

This distinction is intentional: the project records what was actually used and built rather than claiming an integration or AI contribution that was not completed.
6. Architecture
```mermaid
flowchart TD
    A[Runtime Event / Webhook] --> B[Express API]
    B --> C[Validation and Controllers]
    C --> D[Incident and Context Services]
    D --> E[MongoDB]
    D --> F[Repository Mapping]
    D --> G[GitHub Commit Inspection]
    F --> H[Investigation Engine]
    G --> H
    H --> I[Hypotheses, Evidence and Checks]
    I --> J[Human Approval and Task Workflow]
    J --> K[Verification and Activity History]
    I --> L[CodeZero-oriented JSON Handoff]
    E --> M[React Dashboard]
    K --> M
    L --> M
```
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
The backend separates HTTP routing and controllers from validation, persistence and domain services. Dedicated services handle activity recording, context intelligence, runtime orchestration, repository intelligence, code-change analysis and investigation generation.
Frontend structure
frontend/
└── src/
    └── App.jsx
The React application provides the operational dashboard and views for incidents, investigation tasks, repository mappings and activity history.
7. Technology stack
Layer	Technologies
Frontend	React 19, Vite, JavaScript, Axios, Lucide React
Backend	Node.js, Express 5, TypeScript
Validation	Zod
Database	MongoDB Atlas, Mongoose
Repository intelligence	GitHub API workflow
Deployment	Vercel (frontend), Render (backend)
Development	Git, GitHub, npm, VS Code
8. API overview
Method	Endpoint	Purpose
GET	/api/health	Backend health check
GET	/api/incidents	Retrieve incidents
POST	/api/incidents	Create an incident
POST	/api/runtime/webhook	Receive runtime events
GET	/api/tasks	Retrieve investigation tasks
POST	/api/tasks	Create an investigation task
PATCH	/api/tasks/:id	Update task lifecycle
PATCH	/api/tasks/:id/verification	Record verification
GET	/api/activity	Retrieve activity history
GET / POST	/api/repository-mappings	Retrieve or create repository mappings
9. Local setup
Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git
1. Clone the repository
git clone https://github.com/AnnanSaad/Frigga-Flow.git
cd Frigga-Flow
2. Configure the backend
cd backend
npm install
Create backend/.env:
PORT=5000
MONGODB_URI=your_mongodb_connection_string
Do not commit .env files or expose database credentials.
3. Run the backend
npm run dev
The API should be available at http://localhost:5000.

Health endpoint: http://localhost:5000/api/health
4. Run the frontend
Open a second terminal:
cd frontend
npm install
npm run dev
If using a different local backend URL, configure the frontend's VITE_API_URL environment variable to point to the backend API base URL, for example:
VITE_API_URL=http://localhost:5000/api
Open the local Vite URL printed in the terminal.
10. Validation and testing performed
The following checks were performed during development:
- Backend TypeScript check: npx tsc --noEmit — passed.
- Frontend production build: npm run build — passed.
- Backend health endpoint — checked on the deployed service.
- MongoDB connection — confirmed in the backend deployment logs.
- Runtime webhook — exercised with a sample incident and repository/commit context.
- GitHub commit inspection — exercised in the tested repository workflow.
- Task lifecycle — approval and status transitions exercised.
- Verification — saved and checked for persistence.
- Activity history — checked for recorded workflow activity.
- Frontend — opened and checked against the deployed backend.
Automated test coverage: a complete automated Jest/Supertest test suite has not been completed. The checks above are manual workflow checks and build/type checks; they should not be interpreted as a passing automated test suite.
11. Screenshots
Add screenshots captured from the deployed application to a screenshots/ directory in this repository, then replace the filenames below with the actual committed image paths.

Suggested screenshots:
Screen	Suggested file
Dashboard overview	screenshots/dashboard.png
Incident details and runtime context	screenshots/incident-details.png
Investigation hypotheses and checks	screenshots/investigation.png
Task approval and verification	screenshots/task-verification.png
Activity history	screenshots/activity-history.png
Example Markdown once the files have been added:
![Frigga Flow dashboard](screenshots/dashboard.png)
Do not leave screenshot references pointing to files that have not been committed.
12. Current implementation scope and limitations
Frigga Flow is an engineering prototype. The following boundaries are important:
- Runtime events can be submitted through the implemented API. A full production telemetry collection agent is not included.
- The tested GitHub workflow retrieves commit and source context; this is not a complete enterprise-wide repository graph.
- Investigation output depends on the quality and completeness of the supplied runtime and repository context.
- Hypotheses are suggestions for investigation, not guaranteed root-cause diagnoses.
- The CodeZero-oriented handoff is generated JSON that a developer copies manually. There is no live CodeZero API integration.
- There is no live Vörr integration.
- OpenTelemetry-native ingestion is not implemented.
- The application does not automatically edit code, create or merge pull requests, or deploy changes.
- Automated Jest/Supertest test coverage remains future work.
- Production-grade authentication, authorization and enterprise security controls are not implemented.
13. How this could benefit Frigga
This prototype is relevant to Frigga because it focuses on the handoff between understanding a production problem and beginning a code-level investigation.

If developed further and integrated through supported interfaces, a workflow like this could help:
1. Reduce context reconstruction: carry service, environment, repository, commit and runtime evidence together instead of asking engineers to rebuild that context manually.
2. Improve investigation quality: expose evidence, confidence and missing context so responders can challenge weak assumptions.
3. Make handoffs more actionable: provide a consistent investigation summary that can be used when moving from runtime analysis into CodeZero.
4. Preserve human control: keep investigation approval and verification visible rather than silently executing changes.
5. Create a foundation for feedback: store verification outcomes that could later help evaluate investigation quality.
These are potential benefits, not measured outcomes. The current prototype does not establish a quantified reduction in incident resolution time or a production integration with Frigga's products.
What I would work on next at Frigga
As a software developer intern, I would first learn the existing product architecture and team conventions, then work on a narrowly scoped improvement with measurable acceptance criteria. Possible next steps include:
- Define a versioned incident-context and handoff schema.
- Add automated API and workflow tests for ingestion, mapping, approval and verification.
- Improve service/repository/commit correlation and make uncertainty explicit.
- Explore a supported integration boundary for passing investigation context into CodeZero.
- Add traceable verification steps and feedback evaluation.
- Work with engineers to validate the workflow against real, permissioned incident scenarios.
I would not introduce a parallel integration or duplicate an existing Frigga capability without first understanding the product's current architecture and roadmap.
14. Why I built this
I approached this assessment as an engineering problem rather than a request to build another dashboard.

The project required me to connect multiple concerns: API design, data modelling, runtime event ingestion, repository inspection, evidence-based reasoning, task state transitions, persistence, frontend workflows and deployment.

I focused on making the workflow inspectable:
- An incident has identifiable service and environment context.
- Repository and commit information can be inspected.
- Investigation output separates evidence from hypotheses.
- Context warnings make uncertainty visible.
- A human controls task progression.
- Verification is persisted rather than treated as a temporary UI action.
- The handoff is explicit about what is and is not integrated.
I also documented limitations instead of presenting unfinished integrations or unimplemented testing as completed features.

I believe this is the mindset I can bring to Frigga: learn the system, understand the problem, build carefully, verify behavior and communicate technical trade-offs honestly. I would welcome the opportunity to apply that approach to Frigga's production engineering challenges and grow with feedback from the team.
15. Author
Syed Saaduddin
Software Engineer | Backend Systems | APIs | AI/ML
- GitHub: @AnnanSaad
- LinkedIn: Syed Saaduddin
Built as a technical assessment project exploring runtime-to-code context orchestration and developer-centric incident investigation.
