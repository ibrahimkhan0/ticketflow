# TicketFlow — Event Ticket Booking System

**Discover. Book. Experience.**

TicketFlow is a full-stack event ticket booking platform that allows customers to discover events, reserve tickets and manage their bookings, while providing administrators with a dedicated workspace for event and inventory management.

Developed for the **Incubyte Software Craftsperson Apprenticeship assessment**, with an emphasis on Test-Driven Development (TDD), clean code, maintainability and transactional data integrity.

![CI](https://github.com/ibrahimkhan0/ticketflow/actions/workflows/ci.yml/badge.svg)
![Backend Tests](https://img.shields.io/badge/Backend%20Tests-154%20Passed-brightgreen)
![Frontend Tests](https://img.shields.io/badge/Frontend%20Tests-54%20Passed-brightgreen)
![Coverage](https://img.shields.io/badge/Backend%20Coverage-96%25-brightgreen)
![Deployment](https://img.shields.io/badge/Deployment-Live-success)

## Live Application

| Resource | Link |
|---|---|
| Live Application | [Open TicketFlow](https://ticketflow-lyart-seven.vercel.app) |
| Backend API | [Health Endpoint](https://ticketflow-nr8f.onrender.com/api/health) |
| API Documentation | [Swagger UI](https://ticketflow-nr8f.onrender.com/docs) |
| CI Pipeline | [GitHub Actions](https://github.com/ibrahimkhan0/ticketflow/actions) |
| Test Report | [View Detailed Report](docs/TEST_REPORT.md) |

> **Note:** The application is hosted on free-tier infrastructure. The backend may experience cold-start delays after periods of inactivity. If the initial request times out, retry after the backend has started.

## Project Walkthrough

A video demonstration covering customer workflows, administrator functionality, application architecture, automated testing and live deployment.

https://github.com/user-attachments/assets/0478ff67-4d30-42b6-a680-ff2023a9220d

## Features

### Customer Experience

- Account registration and secure login.
- JWT-based authentication and persistent sessions.
- Browse upcoming events.
- Search by event name, venue, category, date and ticket price.
- View real-time availability when event data is refreshed.
- Select ticket quantities with dynamic price calculation.
- Book tickets and receive booking confirmation.
- View personal booking history.
- Cancel eligible bookings before an event starts.
- Automatic seat restoration after cancellation.
- Responsive desktop and mobile interface.

### Administrator Dashboard

- Role-based administrator access.
- Event and inventory statistics.
- Create events with unique event codes.
- Update existing event information.
- Delete events without associated booking records.
- Increase available seat inventory.
- Reopen sold-out events.
- Search and manage upcoming events.

### Engineering Highlights

- Test-Driven Development.
- Layered backend architecture.
- Persistent PostgreSQL database.
- Database migrations with Alembic.
- Transactional booking and cancellation.
- Row-level locking to prevent concurrent overselling.
- Database-enforced constraints.
- Automated quality checks and continuous integration.
- Cloud deployment.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, Lucide React |
| State Management | TanStack Query, React Context |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL 16 |
| Database Migrations | Alembic |
| Authentication | JWT, Argon2 |
| Backend Testing | pytest, pytest-cov |
| Frontend Testing | Vitest, React Testing Library |
| Code Quality | Ruff, ESLint, TypeScript |
| Infrastructure | Docker Compose |
| Continuous Integration | GitHub Actions |
| Deployment | Vercel, Render, Neon |

## System Architecture

```mermaid
flowchart TD
    U[Customer / Administrator] --> F[React Frontend]
    F -->|HTTPS REST API + JWT| A[FastAPI Backend]
    A --> AU[Authentication and Authorization]
    A --> S[Service Layer]
    S --> R[Repository Layer]
    R -->|SQLAlchemy| DB[(PostgreSQL)]
    M[Alembic Migrations] --> DB
```

The backend follows a layered architecture that separates HTTP request handling, business logic and database operations.

- **API Layer:** Request handling, authentication, authorization and HTTP responses.
- **Service Layer:** Business rules, validation, inventory management and transaction coordination.
- **Repository Layer:** Database queries and persistence operations.
- **Model Layer:** Database entities, relationships and constraints.
- **Schema Layer:** Request validation and response serialization.

The frontend uses reusable components, typed API clients, custom hooks and centralized authentication context. TanStack Query manages server state and refreshes affected data after successful mutations.

## Database Design

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    EVENTS ||--o{ BOOKINGS : receives

    USERS {
        int id PK
        string email UK
        string password_hash
        string role
        datetime created_at
    }

    EVENTS {
        int id PK
        string event_code UK
        string name
        string venue
        string category
        datetime starts_at
        decimal ticket_price
        int seats_available
    }

    BOOKINGS {
        int id PK
        int user_id FK
        int event_id FK
        int tickets
        decimal total_price
        datetime booked_at
        string status
    }
```

Booking records preserve their original total price even when event prices are subsequently updated. Cancelled bookings remain in the database to maintain historical records.

## Project Structure

```text
ticketflow/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── alembic/
│   ├── scripts/
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── .env.example
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── docs/
│   └── TEST_REPORT.md
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Python 3.14
- Node.js 24 and npm
- Docker and Docker Compose
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ibrahimkhan0/ticketflow.git
cd ticketflow
```

### 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

The local PostgreSQL database is exposed on port `5433`.

### 3. Configure the backend

```bash
cd backend

python3.14 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

cp .env.example .env
```

Configure the database connection and JWT secret using the provided environment template.

Example development configuration:

```env
APP_NAME=TicketFlow
APP_ENV=development
DATABASE_URL=postgresql+psycopg://ticketflow:ticketflow_dev@localhost:5433/ticketflow
TEST_DATABASE_URL=postgresql+psycopg://ticketflow:ticketflow_dev@localhost:5433/ticketflow_test
JWT_SECRET_KEY=YOUR_GENERATED_SECRET
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=["http://localhost:5173"]
```

Generate a secure JWT secret:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Replace `YOUR_GENERATED_SECRET` with the generated value.

### 4. Apply database migrations

```bash
alembic upgrade head
```

### 5. Create an administrator

```bash
python -m scripts.create_admin
```

Enter the desired administrator email and password when prompted.

Public registration creates customer accounts only. Administrator accounts are provisioned separately to prevent unauthorized privilege escalation.

### 6. Seed demonstration events

```bash
python -m scripts.seed_events
```

This optional script creates sample events and skips existing event codes when rerun.

### 7. Start the backend

```bash
uvicorn app.main:app --reload --port 8000
```

Backend endpoints:

| Resource | URL |
|---|---|
| REST API | http://localhost:8000/api |
| Swagger UI | http://localhost:8000/docs |
| Health Check | http://localhost:8000/api/health |

### 8. Configure and start the frontend

Open a separate terminal from the project root:

```bash
cd frontend

npm ci

cp .env.example .env
```

Ensure the frontend environment contains:

```env
VITE_API_URL=http://localhost:8000/api
```

Start the development server:

```bash
npm run dev
```

Open **http://localhost:5173**.

## Demo Access

Customers can create an account directly through the registration page.

Administrator credentials for the hosted demonstration can be provided separately to assessment reviewers.

For local development, use the administrator creation script described above.

## REST API Reference

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| POST | `/api/events` | Administrator |
| PUT | `/api/events/{id}` | Administrator |
| DELETE | `/api/events/{id}` | Administrator |
| POST | `/api/events/{id}/book` | Authenticated |
| POST | `/api/events/{id}/add-seats` | Administrator |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/{id}/cancel` | Booking owner |

### System

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |

Protected endpoints require a valid JWT access token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Complete request schemas, response models and interactive API testing are available through [Swagger UI](https://ticketflow-nr8f.onrender.com/docs).

## Business Rules

- Event codes must be unique.
- Ticket quantities must be positive integers.
- Past events cannot be booked.
- Customers cannot book more tickets than the available inventory.
- Successful bookings reduce available seat inventory.
- Only booking owners can cancel their reservations.
- Bookings cannot be cancelled after an event starts.
- Cancelled bookings cannot be cancelled again.
- Cancellation restores the corresponding seat inventory.
- Only administrators can create, update or delete events and add seats.
- Event metadata updates cannot overwrite available seat inventory.
- Events with existing booking records cannot be deleted.

## Concurrency and Inventory Consistency

One of the key engineering challenges in a ticket booking system is preventing overselling when multiple customers attempt to reserve the same seats simultaneously.

TicketFlow uses PostgreSQL row-level locking through SQLAlchemy's `SELECT FOR UPDATE` within database transactions.

```mermaid
sequenceDiagram
    participant C as Customer
    participant A as FastAPI
    participant D as PostgreSQL

    C->>A: Request ticket booking
    A->>D: Lock event row
    D-->>A: Current seat availability
    A->>A: Validate date and ticket quantity

    alt Sufficient seats
        A->>D: Deduct seats
        A->>D: Create booking
        A->>D: Commit transaction
        A-->>C: Booking confirmed
    else Insufficient seats or invalid request
        A->>D: Rollback transaction
        A-->>C: Return error
    end
```

This ensures that concurrent booking requests cannot reserve more seats than are available.

Cancellation operations also use locking to ensure the same reservation cannot restore inventory multiple times.

Additionally, event metadata updates are separated from inventory management. This prevents an administrator's stale form data from accidentally overwriting seat changes caused by customer bookings.

## Test-Driven Development

The project follows the **Red-Green-Refactor** development cycle for core requirements.

1. **Red:** Write tests defining the expected behavior.
2. **Green:** Implement functionality to satisfy the tests.
3. **Refactor:** Improve code structure while preserving behavior.

The Git commit history contains incremental test additions, feature implementations, fixes and refactoring commits.

Testing focuses on business requirements, edge cases, authorization, transaction integrity and component behavior.

## Testing and Quality Assurance

### Test Results

| Metric | Result |
|---|---:|
| Backend Tests | 154 passed |
| Frontend Tests | 54 passed |
| Total Automated Tests | **208 passed** |
| Backend Code Coverage | **96%** |
| Frontend Test Suites | 11 passed |
| Failed Tests | 0 |
| Ruff Linting | Passed |
| ESLint | Passed |
| TypeScript Compilation | Passed |
| Production Build | Passed |
| GitHub Actions | Passed |

### Backend Test Coverage

| Component | Coverage |
|---|---:|
| Authentication API | 100% |
| Booking API | 100% |
| Event API | 100% |
| Security Utilities | 100% |
| Database Models | 100% |
| Event Repository | 99% |
| Booking Service | 98% |
| Booking Repository | 96% |
| Authorization Dependencies | 95% |
| Authentication Service | 92% |
| Event Service | 78% |
| Overall | **96%** |

Critical automated test scenarios include:

- Authentication and role-based access.
- Duplicate event code rejection.
- Booking quantity validation.
- Insufficient inventory rejection.
- Past event restrictions.
- Concurrent booking of the last available seat.
- Concurrent cancellation of the same reservation.
- Transaction rollback after booking failure.
- Historical booking price preservation.
- Inventory consistency during administrator updates.

### Running Backend Tests

Create an isolated test database once, if it does not already exist:

```bash
docker compose exec db psql -U ticketflow -d ticketflow -c "CREATE DATABASE ticketflow_test;"
```

Configure `TEST_DATABASE_URL` to point to the dedicated test database.

Never run tests against the production database.

```bash
cd backend
source .venv/bin/activate

pip install pytest pytest-cov ruff==0.17.7

pytest
```

Generate coverage:

```bash
pytest --cov=app --cov-report=term-missing --cov-report=html
```

Run code quality checks:

```bash
ruff check .
ruff format --check .
alembic check
```

### Running Frontend Tests

```bash
cd frontend

npm ci
npm test
```

Generate coverage:

```bash
npm run test:coverage
```

Run linting and production build:

```bash
npm run lint
npm run build
```

For detailed results, see the [Test Report](docs/TEST_REPORT.md).

## Continuous Integration

GitHub Actions automatically verifies code changes pushed to the main branch and pull requests targeting it.

The pipeline consists of two independent jobs:

### Backend Quality and Tests

- Initialize PostgreSQL 16.
- Create an isolated test database.
- Install Python dependencies.
- Run Ruff linting and formatting checks.
- Apply and verify Alembic migrations.
- Execute backend tests.
- Enforce a minimum coverage threshold of 90%.
- Upload test and coverage reports.

### Frontend Quality and Build

- Install dependencies using `npm ci`.
- Run ESLint.
- Execute Vitest tests.
- Generate frontend coverage.
- Compile TypeScript.
- Generate and upload the production build.

Both CI jobs have successfully completed.

## Deployment Architecture

```mermaid
flowchart TD
    U[User Browser]
    V[Vercel - React Frontend]
    R[Render - FastAPI Backend]
    N[(Neon - PostgreSQL)]
    G[GitHub Repository]
    C[GitHub Actions]

    U --> V
    V -->|HTTPS REST API| R
    R -->|SSL Connection| N
    G --> C
    G --> V
    G --> R
```

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | Neon |
| Source Control | GitHub |
| Continuous Integration | GitHub Actions |

Development, test and production databases are configured independently. Production credentials are managed through hosting platform environment variables.

## Engineering Decisions

| Decision | Rationale |
|---|---|
| PostgreSQL | Persistent storage, transactional guarantees and row-level locking |
| FastAPI | Request validation, typed schemas and automatic API documentation |
| Repository and Service Layers | Separation of concerns and maintainable business logic |
| SQLAlchemy and Alembic | Database abstraction and controlled schema migrations |
| Dedicated Inventory Operations | Prevent accidental overwriting of seat availability |
| Decimal Monetary Values | Preserve financial precision in backend calculations |
| JWT Authentication | Straightforward authentication for a REST API |
| Argon2 Password Hashing | Secure storage of user passwords |
| TanStack Query | Server-state caching and invalidation |
| Isolated Test Database | Reliable tests without affecting application data |

## Security Considerations

- Password hashing with Argon2.
- Expiring JWT access tokens.
- Backend-enforced role-based authorization.
- Booking ownership validation.
- Strict request validation.
- Database constraints.
- Restricted production CORS configuration.
- Environment-based secret management.
- Separate development, test and production databases.

Frontend route protection is used for navigation and user experience; authorization is independently enforced by the backend.

## Known Limitations and Future Improvements

- Free-tier hosting may introduce cold-start latency.
- The application does not process actual payments.
- JWTs are stored in browser local storage. HttpOnly cookie-based authentication could reduce token exposure risks.
- The administrator dashboard currently manages upcoming events rather than historical events.
- Frontend automated testing primarily covers components and interactions.
- Dedicated automated browser-based end-to-end tests would improve verification.
- Production-scale usage would benefit from rate limiting, pagination, monitoring and load testing.

## My AI Usage

### AI Tools Used

OpenAI ChatGPT was used as an AI-assisted development tool in this project.

### How AI Was Used

AI assistance supported:

- Requirement analysis and implementation planning.
- Architecture and technology selection.
- Drafting and refining automated tests.
- Generating backend and frontend implementation code.
- Configuring production deployment.
- Preparing technical documentation.

The generated code was evaluated through local execution, automated testing, linting, compilation and manual production verification.

## Author

**Ibrahim Khan**

- GitHub: [@ibrahimkhan0](https://github.com/ibrahimkhan0)

Developed for the Incubyte Software Craftsperson Apprenticeship assessment.
