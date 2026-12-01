# 🚀 Job Agent Backend

<p align="center">
  <strong>A Smart, Automated Job Discovery & Application Tracking Backend</strong>
</p>

<p align="center">
  A containerized Modular Monolith built with Java 21, Spring Boot, MySQL and Docker.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=for-the-badge&logo=springboot" />
  <img src="https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql" />
  <img src="https://img.shields.io/badge/Docker-Containerized-blue?style=for-the-badge&logo=docker" />
  <img src="https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge" />
  <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions" />
</p>

---

## 📌 Overview

**Job Agent Backend** is an automated job discovery, resume analysis, job-matching, and application tracking platform designed to streamline the job search process.

Unlike conventional CRUD-based portfolio projects, this backend focuses on practical backend engineering challenges such as domain state management, concurrency control, automated background processing, skill-weighted matching, auditability, database-level analytics, and containerized deployment.

Built using a **Modular Monolith architecture**, the system separates business responsibilities into independent modules while maintaining a unified deployment.

---

## 💡 Engineering Highlights

| Engineering Challenge | Solution |
|---|---|
| 🔄 Invalid Application States | Domain-driven Finite State Machine (FSM) |
| ⚡ Concurrent Updates | JPA Optimistic Locking |
| 📜 Traceability | Append-only Application Audit Trail |
| 🎯 Job Matching | Rule-based filtering and skill-weighted scoring |
| 🧠 Matching Optimization | Content-hash caching |
| 🤖 Background Automation | Fault-isolated scheduled batch processing |
| 📊 Dashboard Performance | Database-level aggregation using JPA projections |
| 🐳 Containerization | Multi-stage Docker build with non-root runtime |
| 🔁 CI Automation | GitHub Actions testing and Docker build pipeline |

---

## 🏗️ Architecture

```text
Job Agent Backend
│
├── Authentication & Security
│   ├── Registration
│   ├── Login
│   ├── JWT
│   └── Role-based Authorization
│
├── Profile & Skills
│   ├── Candidate Profiles
│   ├── Skill Management
│   └── Job Preferences
│
├── Resume Management
│   ├── File Upload
│   ├── PDF / DOCX Parsing
│   └── Resume Storage
│
├── Jobs & Sources
│   ├── Job Listings
│   ├── Job Management
│   └── Content Hashing
│
├── Matching Engine
│   ├── Hard Preference Filtering
│   ├── Skill Weighting
│   ├── Match Scoring
│   └── Cached Evaluations
│
├── Applications
│   ├── Application Lifecycle
│   ├── State Machine
│   ├── Optimistic Locking
│   └── Audit Trail
│
├── Dashboard
│   └── Aggregated Application Metrics
│
└── Scheduler
    └── Automated Job Matching
```

---

## ⚙️ Core Modules

| Module | Responsibility |
|---|---|
| 🔐 Auth & Security | JWT authentication and role-based security |
| 👤 Profile & Skills | Candidate profile, preferences, and skill management |
| 📄 Resume Management | Resume upload, parsing, and storage |
| 💼 Jobs & Sources | Job listings and content-hash management |
| 🎯 Matching Engine | Hard rules, weighted scoring, and caching |
| 📋 Applications | Application lifecycle, FSM, locking, and audit |
| 📊 Dashboard | Database-level aggregated analytics |
| ⏰ Scheduler | Automated periodic job matching |

---

## 🧠 Job Matching Engine

The matching engine evaluates job listings against candidate preferences and skills.

### Matching Pipeline

```text
Job Listing
    │
    ▼
Hard Preference Rules
    │
    ├── Location
    ├── Job Preferences
    └── Eligibility Filters
    │
    ▼
Skill-Weighted Evaluation
    │
    ├── Required Skills
    ├── Optional Skills
    └── Skill Overlap
    │
    ▼
Match Score
    │
    ▼
Cached Evaluation
    │
    ▼
Job Recommendation
```

### Matching Optimization

- Hard-preference filtering before scoring
- Required and optional skill weighting
- Content-hash-based evaluation caching
- Avoids unnecessary re-evaluation of unchanged job listings

---

## ⏰ Automated Job Matching Scheduler

The `JobMatchingScheduler` periodically evaluates job-resume combinations across registered users.

### Scheduler Features

- Spring `@Scheduled` execution
- Configurable Cron expressions
- Dedicated scheduling thread pool
- Per-user exception isolation
- Configurable enable/disable switch
- Automated periodic matching

### Configuration

```properties
jobagent.scheduler.enabled=true
jobagent.scheduler.matching-cron=0 0 */6 * * *
spring.task.scheduling.pool.size=4
spring.task.scheduling.thread-name-prefix=job-agent-scheduler-
```

### Default Schedule

```text
Every 6 hours

00:00
06:00
12:00
18:00
```

### Local Testing Schedule

To trigger the scheduler every minute:

```properties
jobagent.scheduler.matching-cron=0 * * * * *
```

After testing, restore the six-hour schedule.

### Disable Scheduler

```properties
jobagent.scheduler.enabled=false
```

---

## 📋 Application Lifecycle Management

Applications follow a controlled state-transition model using a domain-level Finite State Machine.

### State Transition Guardrails

- Invalid transitions are rejected at the domain level.
- Business rules are enforced before persistence.
- Concurrent modifications are controlled through optimistic locking.
- Every status transition is recorded in an append-only audit table.

### Concurrency Control

JPA optimistic locking protects application records from lost updates during concurrent modifications.

Conflicting modifications are handled through centralized exception handling with an HTTP:

`409 Conflict`

---

## 📊 Dashboard & Analytics

The dashboard summary endpoint:

```http
GET /api/applications/summary
```

Uses **Spring Data JPA Interface Projections** to retrieve aggregated metrics directly from the database.

### Benefits

- Avoids unnecessary entity loading
- Reduces memory consumption
- Improves query efficiency
- Provides optimized dashboard summaries

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot |
| Web | Spring Web |
| Security | Spring Security |
| Authentication | JWT (JJWT) |
| Password Encoding | BCrypt |
| Database | MySQL 8.0 |
| ORM | Hibernate / Spring Data JPA |
| Database Migration | Flyway |
| Resume Parsing | Apache PDFBox / Apache POI |
| API Documentation | OpenAPI 3 / Swagger UI |
| Testing | JUnit 5 / Mockito |
| Containerization | Docker / Docker Compose |
| CI/CD | GitHub Actions |
| Monitoring | Spring Boot Actuator |
| Build Tool | Maven |

---

## 🐳 Docker Deployment

Run the complete backend stack using Docker Compose.

### Prerequisites

- Docker Desktop
- Docker Compose
- Windows users: Docker Desktop with WSL 2 recommended

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Md-Altaf1/AI-Agent.git
```

```bash
cd AI-Agent/backend
```

### 2️⃣ Build & Start

```bash
docker compose up --build
```

Run in the background:

```bash
docker compose up --build -d
```

### 3️⃣ Verify Services

| Service | URL |
|---|---|
| Backend | `http://localhost:8080` |
| Swagger UI | `http://localhost:8080/swagger-ui.html` |
| Health Check | `http://localhost:8080/actuator/health` |

### 4️⃣ Stop the Stack

```bash
docker compose down
```

### Persistent Storage

Docker named volumes preserve:

- `mysql_data` — database persistence
- `resume_uploads` — uploaded resume files

---

## 🧪 Testing

Run the automated test suite:

### Linux / macOS

```bash
./mvnw test
```

### Windows PowerShell

```powershell
.\mvnw.cmd test
```

### Testing Focus

- Finite State Machine transition validation
- Application service business logic
- Scheduler behavior
- Error handling
- Domain rules

---

## 🔄 CI Pipeline

GitHub Actions automatically executes the CI workflow on pushes and pull requests.

### Pipeline Responsibilities

- Maven test execution
- Docker image build
- Automated CI validation

Workflow:

```text
Git Push / Pull Request
        │
        ▼
GitHub Actions
        │
        ▼
Maven Tests
        │
        ▼
Docker Build
        │
        ▼
CI Validation
```

---

## 📚 Key Engineering Learnings

### 1. Domain-Driven Guardrails

Encapsulating application state-transition rules inside `ApplicationStatus` keeps business rules centralized and prevents invalid lifecycle transitions.

### 2. Schema Evolution

Flyway versioned SQL migrations provide predictable database schema evolution across development and containerized environments.

### 3. Container Security

Running the container as a non-root `appuser` and correctly configuring Linux file permissions helps avoid runtime permission failures.

### 4. Multi-Stage Docker Builds

Separating Maven build dependencies from the runtime environment reduces the final image size and limits the runtime environment to what is required.

### 5. Fault-Isolated Scheduling

Isolating failures per user prevents one unsuccessful matching evaluation from interrupting the entire batch.

### 6. Query Optimization

Interface projections allow dashboard analytics to retrieve only required data instead of loading complete entity graphs.

---

## 🗺️ Roadmap

- [ ] External Job Board API integrations
- [ ] Automated job ingestion pipelines
- [ ] AI-powered resume-to-job description analysis
- [ ] Skill gap identification
- [ ] Cover letter generation
- [ ] Chrome Extension companion
- [ ] Automated job application assistance

---

## 🎯 Project Goals

- Build maintainable backend systems
- Implement practical backend engineering patterns
- Automate repetitive job discovery workflows
- Improve matching efficiency
- Develop reliable containerized applications

---

<p align="center">
  <strong>Built with Java, Spring Boot, and a focus on practical backend engineering.</strong>
</p>
