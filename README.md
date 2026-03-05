# 🔍 API Contract Monitoring Platform

A full-stack **API Contract Monitoring** system that automatically tracks changes in **OpenAPI (Swagger)** specifications over time. It periodically fetches remote specs, detects **breaking** and **non-breaking** changes at every structural level (endpoints, methods, parameters, request/response bodies, component schemas), and delivers real-time updates to a modern dark-themed SaaS dashboard.

---

## 📑 Table of Contents

- [Architecture Overview](#architecture-overview)
- [System Flowcharts](#system-flowcharts)
  - [High-Level Architecture](#high-level-architecture)
  - [API Registration Flow](#api-registration-flow)
  - [Scheduler Monitoring Loop](#scheduler-monitoring-loop)
  - [OpenAPI Change Detection Pipeline](#openapi-change-detection-pipeline)
  - [Real-Time Notification Flow](#real-time-notification-flow)
  - [Frontend Data Flow](#frontend-data-flow)
- [Tech Stack](#tech-stack)
- [Database Schema (ER Diagram)](#database-schema-er-diagram)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Key Features](#key-features)
  - [Change Detection Engine](#change-detection-engine)
  - [Breaking vs Non-Breaking Classification](#breaking-vs-non-breaking-classification)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Configuration](#configuration)
- [Frontend Pages](#frontend-pages)

---

## Architecture Overview

The platform follows a **3-tier architecture**:

| Layer       | Technology                        | Purpose                                        |
|-------------|-----------------------------------|-------------------------------------------------|
| **Frontend**   | React 19, Vite, TailwindCSS      | Dark SaaS dashboard with real-time updates      |
| **Backend**    | Spring Boot 3.5.9, Java 17       | REST API, scheduler, change detection engine    |
| **Database**   | PostgreSQL                        | Persistent storage of specs, changelogs, audit  |

---

## System Flowcharts

### High-Level Architecture

```mermaid
flowchart TB
    subgraph Frontend["🖥️ React Frontend (Vite + TailwindCSS)"]
        Dashboard["Dashboard Page"]
        Registry["API Registry Page"]
        Details["API Details Page"]
        Alerts["Alerts Page"]
        ActivityFeed["Activity Feed Component"]
    end

    subgraph Backend["⚙️ Spring Boot Backend"]
        Controllers["REST Controllers"]
        Services["Service Layer"]
        Scheduler["Scheduled Task (50s)"]
        ChangeEngine["Change Detection Engine"]
        SSE["SSE / Real-Time Push"]
    end

    subgraph Database["🗄️ PostgreSQL"]
        MonitoredAPI["monitored_api"]
        SpecSnapshot["api_spec_snapshot"]
        ChangeLog["api_change_log"]
        ExecLog["api_check_execution_log"]
    end

    subgraph External["🌐 External"]
        RemoteAPIs["Remote OpenAPI Specs"]
    end

    Frontend <-->|"REST API (Axios)"| Controllers
    Frontend <-.->|"SSE Stream"| SSE
    Controllers --> Services
    Scheduler --> Services
    Services --> ChangeEngine
    Services --> Database
    ChangeEngine -->|"Fetch Spec"| RemoteAPIs
    Services -->|"Push Events"| SSE
```

### API Registration Flow

```mermaid
flowchart TD
    A["👤 User clicks 'Add API'"] --> B["📝 Fill form: Name, URL, Interval"]
    B --> C["POST /api/register_api"]
    C --> D{"HelperService:\nIs URL reachable?"}
    D -->|No| E["❌ Throw APIValidationException:\n'URL is Unreachable'"]
    D -->|Yes| F{"HelperService:\nIs valid OpenAPI spec?"}
    F -->|No| G["❌ Throw APIValidationException:\n'Invalid URL — use raw spec URL'"]
    F -->|Yes| H["✅ Create MonitoredAPI entity"]
    H --> I["Save to monitored_api table"]
    I --> J["Return ResponseAPIContractDto\n(id, name, interval, message)"]
    J --> K["🖥️ Frontend refreshes API list"]

    style E fill:#7f1d1d,stroke:#f87171,color:#fca5a5
    style G fill:#7f1d1d,stroke:#f87171,color:#fca5a5
    style H fill:#14532d,stroke:#4ade80,color:#bbf7d0
```

### Scheduler Monitoring Loop

```mermaid
flowchart TD
    START["⏰ Scheduler wakes up\n(every 50 seconds)"] --> FETCH_APIS["Fetch all enabled MonitoredAPIs"]
    FETCH_APIS --> CHECK_EMPTY{"apis.size() == 0?"}
    CHECK_EMPTY -->|"Yes"| DONE["⏸️ Return — nothing to do"]
    CHECK_EMPTY -->|"No"| LOOP["For each MonitoredAPI"]

    LOOP --> ELIGIBLE{"isEligible?\n(lastCheckedAt + interval < now)"}
    ELIGIBLE -->|"No"| SKIP["Skip → continue to next API"]
    ELIGIBLE -->|"Yes"| GET_SNAP{"Get latest\nAPISpecSnapshot"}

    GET_SNAP -->|"No snapshot exists\n(first run)"| SAVE_FIRST["Fetch spec → Normalize → Hash\n→ Save as first snapshot"]
    GET_SNAP -->|"Snapshot exists"| COMPARE{"isChanged?\n(SHA-256 hash comparison)"}

    COMPARE -->|"No change"| MARK_OK["Status stays OK"]
    COMPARE -->|"Changed!"| DETECT["Run Change Detection\nEngine (deep structural diff)"]

    DETECT --> SAVE_CHANGES["Save new snapshot +\nall APIChangeLog entries"]
    SAVE_CHANGES --> MARK_BREAKING["Set status =\nBREAKING_CHANGE_DETECTED"]

    SAVE_FIRST --> UPDATE["Update lastCheckedAt\n→ Save MonitoredAPI"]
    MARK_OK --> UPDATE
    MARK_BREAKING --> UPDATE

    UPDATE --> LOG["Save APICheckExecutionLog\n→ Push SSE event"]
    LOG --> NEXT["Next API in loop"]
    NEXT --> LOOP

    SKIP --> NEXT

    subgraph Error Handling
        direction TB
        ERR["⚠️ Exception caught"] --> SAVE_ERR["Log error +\nsaveFailure() → SSE push"]
        SAVE_ERR --> CONT["Continue to next API"]
    end

    DETECT -.->|"on error"| ERR

    style START fill:#581c87,stroke:#a855f7,color:#e9d5ff
    style DETECT fill:#1e3a5f,stroke:#60a5fa,color:#bfdbfe
    style MARK_BREAKING fill:#7f1d1d,stroke:#f87171,color:#fca5a5
    style LOG fill:#14532d,stroke:#4ade80,color:#bbf7d0
```

### OpenAPI Change Detection Pipeline

```mermaid
flowchart TD
    INPUT["Old Spec JSON + New Spec JSON"] --> PARSE["Parse both into Jackson JsonNode trees"]

    PARSE --> PATH_CHANGES["1️⃣ PathChanges\n(Endpoint-level)"]
    PARSE --> SCHEMA_CHANGES["2️⃣ ComponentSchemaChanges\n(DTO/Schema-level)"]

    subgraph PathAnalysis["Path-Level Analysis"]
        PATH_CHANGES --> P1["Detect removed endpoints → BREAKING"]
        PATH_CHANGES --> P2["Detect added endpoints → NON_BREAKING"]
        PATH_CHANGES --> P3["For common paths → MethodChanges"]

        P3 --> M1["Detect removed HTTP methods → BREAKING"]
        P3 --> M2["Detect added HTTP methods → NON_BREAKING"]
        P3 --> M3["For common methods → drill deeper"]

        M3 --> PARAM["ParameterChanges"]
        M3 --> REQ["RequestBodyChanges"]
        M3 --> RESP["ResponseBodyChanges"]

        PARAM --> PA1["Removed required param → BREAKING"]
        PARAM --> PA2["Added required param → BREAKING"]
        PARAM --> PA3["Optional→Required change → BREAKING"]
        PARAM --> PA4["Schema/type change → BREAKING"]
        PARAM --> PA5["Added optional param → NON_BREAKING"]

        REQ --> RQ1["Request body added (required) → BREAKING"]
        REQ --> RQ2["Request body required flag change → BREAKING"]
        REQ --> RQ3["Content-type removed → BREAKING"]
        REQ --> RQ4["Schema changed per content-type → BREAKING"]

        RESP --> RS1["Status code removed → BREAKING"]
        RESP --> RS2["Response schema changed → BREAKING"]
    end

    subgraph SchemaAnalysis["Component Schema Analysis"]
        SCHEMA_CHANGES --> S1["Deleted schema/DTO → BREAKING"]
        SCHEMA_CHANGES --> S2["Added schema/DTO → NON_BREAKING"]
        SCHEMA_CHANGES --> S3["For common schemas → property comparison"]

        S3 --> SP1["Deleted field → BREAKING"]
        S3 --> SP2["Added field → NON_BREAKING"]
        S3 --> SP3["Type changed → BREAKING"]
        S3 --> SP4["New required constraint → BREAKING"]
        S3 --> SP5["Enum values removed → BREAKING"]
    end

    PATH_CHANGES --> OUTPUT["List of APIChange objects\n(type + summary)"]
    SCHEMA_CHANGES --> OUTPUT

    style INPUT fill:#581c87,stroke:#a855f7,color:#e9d5ff
    style OUTPUT fill:#14532d,stroke:#4ade80,color:#bbf7d0
```

### Real-Time Notification Flow

```mermaid
flowchart LR
    Scheduler["Scheduler completes\nAPI check"] --> ExecLogService["APICheckExecutionLogService"]
    ExecLogService --> SaveLog["Save execution log\nto database"]
    ExecLogService --> ToDTO["Convert to\nActivityEventDto"]
    ToDTO --> SseService["SseService.sendEvent()"]
    SseService --> Emitters["Broadcast to all\nconnected SSE emitters"]
    Emitters --> Frontend["🖥️ Frontend\nEventSource listener"]
    Frontend --> ActivityFeed["Activity Feed\nupdates in real-time"]

    style Scheduler fill:#581c87,stroke:#a855f7,color:#e9d5ff
    style Frontend fill:#1e3a5f,stroke:#60a5fa,color:#bfdbfe
    style ActivityFeed fill:#14532d,stroke:#4ade80,color:#bbf7d0
```

### Frontend Data Flow

```mermaid
flowchart TD
    AppMount["App Component Mounts"] --> FetchStats["GET /dashboard/stats"]
    AppMount --> FetchAPIs["GET /api/getAll"]
    AppMount --> FetchActivity["GET /activity"]
    AppMount --> ConnectSSE["Connect SSE\n(/api/sse/stream)"]

    FetchStats --> StatsCards["StatCard Components\n(Total APIs, Health %, Alerts)"]
    FetchAPIs --> ApiGrid["ApiStatusCard Grid"]
    FetchActivity --> Feed["ActivityFeed Component"]
    ConnectSSE --> Feed

    ApiGrid -->|"Click card"| NavDetail["Navigate to\n/api/:id"]
    NavDetail --> FetchHistory["GET /api/{id}/history"]
    FetchHistory --> Timeline["Snapshot Timeline\n(left panel)"]
    FetchHistory --> DiffView["DiffViewer Component\n(right panel)"]

    ApiGrid -->|"Click 'Registry'"| NavRegistry["Navigate to\n/registry"]
    NavRegistry --> FetchRegistry["GET /api/getAll"]
    FetchRegistry --> Table["Filterable/Searchable\nAPI Table"]

    style AppMount fill:#581c87,stroke:#a855f7,color:#e9d5ff
    style Feed fill:#14532d,stroke:#4ade80,color:#bbf7d0
    style DiffView fill:#1e3a5f,stroke:#60a5fa,color:#bfdbfe
```

---

## Tech Stack

### Backend

| Technology             | Version    | Purpose                                          |
|------------------------|------------|--------------------------------------------------|
| Java                   | 17         | Core language                                    |
| Spring Boot            | 3.5.9      | Application framework                            |
| Spring Data JPA        | —          | ORM / database access                            |
| Spring WebFlux         | —          | Reactive web client for spec fetching            |
| Hibernate              | —          | JPA implementation with PostgreSQL dialect        |
| PostgreSQL             | —          | Relational database (JSONB for spec storage)     |
| Swagger Parser (v3)    | 2.1.16     | Validate OpenAPI spec URLs                        |
| Jackson (ObjectMapper) | —          | JSON parsing, normalization, and tree comparison |
| SHA-256 (MessageDigest)| —          | Spec hashing for fast change detection           |

### Frontend

| Technology         | Version | Purpose                                 |
|--------------------|---------|------------------------------------------|
| React              | 19      | UI library                               |
| Vite               | 7       | Build tool & dev server                  |
| TailwindCSS        | 3.4     | Utility-first CSS framework              |
| React Router DOM   | 7       | Client-side routing                      |
| Axios              | 1.13    | HTTP client for REST API calls           |
| Framer Motion      | 12      | Animations and transitions               |
| Lucide React       | 0.563   | Icon library                             |
| STOMP.js + SockJS  | 7.3     | WebSocket client for real-time updates   |

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    MONITORED_API {
        int id PK
        string api_name
        string spec_url
        enum status "OK | BREAKING_CHANGE_DETECTED | ERROR"
        boolean enabled
        int check_interval_minutes
        datetime created_at
        datetime last_checked_at
    }

    API_SPEC_SNAPSHOT {
        long id PK
        int api_id FK
        jsonb spec_json "Normalized OpenAPI JSON"
        string spec_hash "SHA-256 hash"
        datetime last_created_at
    }

    API_CHANGE_LOG {
        int id PK
        int api_id FK
        long old_snapshot_id FK
        long new_snapshot_id FK
        enum change_type "BREAKING | NON_BREAKING"
        text change_summary
        boolean acknowledged
        string acknowledged_by
        datetime acknowledged_at
        datetime created_at
    }

    API_CHECK_EXECUTION_LOG {
        int id PK
        int api_id FK
        datetime executed_at
        enum status "NO_CHANGE | CHANGED | ERROR | SKIPPED"
        text message
    }

    MONITORED_API ||--o{ API_SPEC_SNAPSHOT : "has snapshots"
    MONITORED_API ||--o{ API_CHANGE_LOG : "has changelogs"
    MONITORED_API ||--o{ API_CHECK_EXECUTION_LOG : "has execution logs"
    API_SPEC_SNAPSHOT ||--o{ API_CHANGE_LOG : "old_snapshot"
    API_SPEC_SNAPSHOT ||--o{ API_CHANGE_LOG : "new_snapshot"
```

---

## Project Structure

```
API-CONTRACT-MONITORING/
│
├── API-Contract-Monitoring-Platform/     # 🔧 Spring Boot Backend
│   ├── pom.xml                           # Maven dependencies
│   └── src/main/java/com/nithin/API_Contract_Monitoring_Platform/
│       ├── ApiContractMonitoringPlatformApplication.java   # Main entry point
│       │
│       ├── Configuration/
│       │   ├── CorsConfig.java           # CORS (allows localhost:5173)
│       │   └── RestClientConfiguration.java
│       │
│       ├── Controller/
│       │   ├── APIController.java        # /api/* — register, list, history, SSE
│       │   ├── DashboardController.java  # /dashboard/stats
│       │   ├── ActivityController.java   # /activity — recent execution logs
│       │   └── SseController.java        # /api/sse/stream
│       │
│       ├── Service/
│       │   ├── APIService.java           # Core business logic (CRUD, diff, snapshots)
│       │   ├── ActivityService.java      # Activity feed (top 8 execution logs)
│       │   ├── APICheckExecutionLogService.java  # Execution audit + SSE push
│       │   ├── HelperService.java        # URL validation, OpenAPI spec validation
│       │   └── SseService.java           # Server-Sent Events broadcaster
│       │
│       ├── OpenAPI/Services/
│       │   ├── OpenAPIFetcher.java        # HTTP GET to fetch remote spec
│       │   ├── OpenAPINormalizer.java      # Strip cosmetic keys, canonical JSON
│       │   ├── SpecHashGenerator.java     # SHA-256 hash of normalized JSON
│       │   └── ChangeDetection/
│       │       ├── DetectChanges.java      # Orchestrator (paths + schemas)
│       │       ├── PathChanges.java        # Endpoint add/remove detection
│       │       ├── MethodChanges.java      # HTTP method add/remove detection
│       │       ├── ParameterChanges.java   # Param type/required/schema changes
│       │       ├── RequestBodyChanges.java # Request body & content-type changes
│       │       ├── ResponseBodyChanges.java# Status code & response schema changes
│       │       ├── ComponentSchemaChanges.java # DTO field-level deep comparison
│       │       └── HelperMethods.java      # Shared utilities (toSet, params, etc.)
│       │
│       ├── Schedular/
│       │   └── Schedular.java            # @Scheduled(fixedDelay=50000) polling loop
│       │
│       ├── model/
│       │   ├── MonitoredAPI.java          # JPA entity: monitored_api
│       │   ├── APISpecSnapshot.java       # JPA entity: api_spec_snapshot (JSONB)
│       │   ├── APIChangeLog.java          # JPA entity: api_change_log
│       │   ├── APICheckExecutionLog.java  # JPA entity: execution audit trail
│       │   └── APIChange.java            # POJO: type + summary (not persisted)
│       │
│       ├── DTO/
│       │   ├── RegisterAPIContractDto.java    # Input: url, apiName, intervalMinutes
│       │   ├── ResponseAPIContractDto.java    # Output: id, name, time, message
│       │   ├── DashboardStatsDTO.java         # totalApis, systemHealthScore, activeAlerts
│       │   ├── APISpecSummaryDTO.java         # API list card data
│       │   ├── SnapshotHistoryDTO.java        # History timeline with changes
│       │   └── ActivityEventDto.java          # Real-time activity event
│       │
│       ├── Enums/
│       │   ├── ApiStatus.java            # OK, BREAKING_CHANGE_DETECTED, ERROR
│       │   ├── ChangeType.java           # BREAKING, NON_BREAKING, DOCUMENTATION, UNKNOWN
│       │   └── ExecutionStatus.java      # NO_CHANGE, CHANGED, ERROR, SKIPPED
│       │
│       ├── Repository/
│       │   ├── APIRepository.java
│       │   ├── APISpecRepository.java
│       │   ├── APIChangeLogRepo.java
│       │   └── APICheckExecutionRepository.java
│       │
│       └── GlobalExceptionHandling/
│           ├── ExceptionHandling.java
│           ├── APINotFoundException.java
│           ├── APIValidationException.java
│           └── FetchingException.java
│
├── Frontend/                             # 🎨 React Frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx                      # App entry point
│       ├── App.jsx                       # Router + Dashboard page
│       ├── index.css                     # Global styles & Tailwind
│       ├── App.css
│       │
│       ├── pages/
│       │   ├── ApiRegistryPage.jsx       # Searchable/filterable API table
│       │   ├── ApiDetailsPage.jsx        # Snapshot history + diff viewer
│       │   └── AlertsPage.jsx            # Alert rules & destinations (mock)
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   └── Layout.jsx            # Sidebar + header + page outlet
│       │   └── ui/
│       │       ├── StatCard.jsx           # Dashboard stat card
│       │       ├── ApiStatusCard.jsx      # API card in the grid
│       │       ├── ActivityFeed.jsx       # Real-time activity log
│       │       ├── DiffViewer.jsx         # Change diff display
│       │       └── ApiRegistrationModal.jsx  # Modal form to register APIs
│       │
│       └── lib/
│           ├── api.js                    # Axios HTTP client (all API calls)
│           ├── activitySocket.js         # STOMP/SockJS WebSocket client
│           └── utils.js                  # Utility functions (cn)
│
└── README.md                             # 📖 This file
```

---

## API Endpoints

### API Controller — `/api`

| Method | Endpoint              | Description                              | Request Body                  | Response                   |
|--------|-----------------------|------------------------------------------|-------------------------------|----------------------------|
| POST   | `/api/register_api`   | Register a new API to monitor            | `RegisterAPIContractDto`      | `ResponseAPIContractDto`   |
| GET    | `/api/getAll`         | List all enabled monitored APIs          | —                             | `List<APISpecSummaryDTO>`  |
| GET    | `/api/{apiId}/history`| Get snapshot change history for an API   | —                             | `List<SnapshotHistoryDTO>` |
| GET    | `/api/show_apis`      | SSE stream for API change events         | —                             | `SseEmitter`               |

### Dashboard Controller — `/dashboard`

| Method | Endpoint          | Description                     | Response             |
|--------|-------------------|---------------------------------|----------------------|
| GET    | `/dashboard/stats`| Get dashboard statistics        | `DashboardStatsDTO`  |

### Activity Controller — `/activity`

| Method | Endpoint    | Description                            | Response                   |
|--------|-------------|----------------------------------------|----------------------------|
| GET    | `/activity` | Get latest 8 execution log events      | `List<ActivityEventDto>`   |

### SSE Controller — `/api/sse`

| Method | Endpoint          | Description                          | Response       |
|--------|-------------------|--------------------------------------|----------------|
| GET    | `/api/sse/stream` | Subscribe to real-time event stream  | `SseEmitter`   |

---

## Key Features

### Change Detection Engine

The change detection engine performs a **deep structural diff** between two OpenAPI specification snapshots. It operates at multiple levels:

```
OpenAPI Spec
├── Paths (Endpoints)
│   ├── Added / Removed endpoints
│   └── Per-endpoint HTTP Methods
│       ├── Added / Removed methods
│       ├── Parameters
│       │   ├── Added / Removed (required vs optional)
│       │   ├── Required flag changes
│       │   └── Schema / type / format changes
│       ├── Request Body
│       │   ├── Added / Removed
│       │   ├── Required flag changes
│       │   ├── Content-type additions/removals
│       │   └── Schema changes per content-type
│       └── Response Body
│           ├── Status code removals
│           └── Response schema changes
│
└── Components → Schemas (DTOs)
    ├── Added / Removed schemas
    └── Per-schema Property Comparison
        ├── Added / Removed fields
        ├── Type changes
        ├── New required constraints
        └── Enum value narrowing
```

### Breaking vs Non-Breaking Classification

| Classification     | Examples                                                                 |
|--------------------|--------------------------------------------------------------------------|
| **🔴 BREAKING**    | Removed endpoint, removed HTTP method, removed required parameter        |
|                    | Parameter type/schema changed, optional → required conversion            |
|                    | Request body schema changed, content-type removed                        |
|                    | Response status code removed, response schema changed                    |
|                    | Schema/DTO deleted, field type changed, enum values narrowed             |
| **🟢 NON_BREAKING**| Added endpoint, added HTTP method, added optional parameter              |
|                    | New schema/DTO added, new optional field added                           |
|                    | Request body removed (relaxation)                                        |

### Spec Processing Pipeline

1. **Fetch** — `OpenAPIFetcher` downloads the raw OpenAPI JSON/YAML from the remote URL via `RestTemplate`
2. **Normalize** — `OpenAPINormalizer` strips cosmetic-only fields (`description`, `summary`, `title`, `example`, `tags`, `externalDocs`, `contact`, `license`, `termsOfService`) and produces a **canonical JSON** with sorted keys
3. **Hash** — `SpecHashGenerator` computes a **SHA-256 hash** of the normalized JSON for fast equality checks
4. **Compare** — If hashes differ, the `DetectChanges` engine runs a full structural diff

---

## Getting Started

### Prerequisites

- **Java** 17+
- **Maven** 3.9+
- **PostgreSQL** 12+ (create a database named `api_contract_watcher`)
- **Node.js** 18+ with npm

### Backend Setup

```bash
# 1. Navigate to the backend directory
cd API-Contract-Monitoring-Platform

# 2. Update database credentials in:
#    src/main/resources/application.properties
#    - spring.datasource.url
#    - spring.datasource.username
#    - spring.datasource.password

# 3. Build and run
./mvnw spring-boot:run
# Backend starts on http://localhost:8080
```

### Frontend Setup

```bash
# 1. Navigate to the frontend directory
cd Frontend

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
# Frontend starts on http://localhost:5173
```

---

## Configuration

### Backend (`application.properties`)

| Property                                  | Default Value                                      | Description                         |
|-------------------------------------------|----------------------------------------------------|-------------------------------------|
| `spring.datasource.url`                   | `jdbc:postgresql://localhost:5432/api_contract_watcher` | PostgreSQL connection URL      |
| `spring.datasource.username`              | `postgres`                                         | Database username                   |
| `spring.datasource.password`              | *(set your password)*                              | Database password                   |
| `server.port`                             | `8080`                                             | Backend server port                 |
| `spring.jpa.hibernate.ddl-auto`           | `update`                                           | Auto-create/update schema           |

### Scheduler

| Parameter         | Value    | Location            | Description                                     |
|-------------------|----------|---------------------|-------------------------------------------------|
| `fixedDelay`      | `50000`  | `Schedular.java`    | Polling interval in milliseconds (50 seconds)    |
| `checkInterval`   | per API  | `MonitoredAPI`      | Per-API check interval (in minutes)              |

### CORS

The backend allows requests from `http://localhost:5173` (Vite dev server). Update `CorsConfig.java` if your frontend runs on a different port.

---

## Frontend Pages

| Page                | Route          | Description                                                      |
|---------------------|----------------|------------------------------------------------------------------|
| **Dashboard**       | `/`            | Stats cards, monitored API grid, real-time activity feed         |
| **API Registry**    | `/registry`    | Searchable, filterable table of all registered APIs              |
| **API Details**     | `/api/:id`     | Snapshot history timeline + diff viewer with change details      |
| **Alerts**          | `/alerts`      | Alert rules & notification destinations *(currently mock data)*  |
| **History**         | `/history`     | Full change history placeholder                                  |
| **Activity**        | `/activity`    | Activity log placeholder                                         |
| **Settings**        | `/settings`    | Monitoring preferences placeholder                               |

---

> **Built by Nithin Reddy** — API Contract Monitoring Platform
