# AI-Powered Smart Campus Navigation System

**Mount Kenya University (MKU) — Main Campus, Thika, Kenya**

A mobile-responsive web application that combines an interactive campus map, an intelligent conversational assistant, QR-based location anchoring and teaching timetable management to help students, staff and visitors find campus facilities and navigate more efficiently.

**Status:** Academic project under functional testing and campus validation.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

## Table of contents

- [Problem statement](#problem-statement)
- [Proposed solution](#proposed-solution)
- [Objectives](#objectives)
- [Key features](#key-features)
- [System architecture](#system-architecture)
- [Technology stack](#technology-stack)
- [Installation](#installation)
- [Demonstration](#demonstration)
- [Screenshots](#screenshots)
- [Testing and validation](#testing-and-validation)
- [Known limitations](#known-limitations)
- [Personal contributions](#personal-contributions)
- [Future improvements](#future-improvements)

## Problem statement

Navigating a large university campus can be difficult for new students, continuing students, staff and visitors, especially when lecture venues, offices and other facilities are unfamiliar or change over time.

Conventional directions rely on static signs, printed maps and asking other people. These methods do not always provide current room-level information, directions from a user's known location, or a direct connection between a student's class schedule and the relevant venue. Students may spend unnecessary time looking for lecture halls and laboratories, arrive late to classes, or repeatedly depend on staff for directions. Visitors can experience similar difficulties when locating administrative offices and support services.

The project addresses the need for a unified, accessible campus-specific navigation system that connects conversational location search with visual guidance and maintained campus information.

## Proposed solution

The AI-Powered Smart Campus Navigation System integrates a searchable Leaflet campus map with a database-grounded conversational assistant. Users can ask questions in natural language, identify a building or room, inspect facility information and see the matching building on the map. The assistant prioritizes stored campus data to avoid inventing locations; optional hosted AI interpretation can improve handling of unfamiliar phrasing.

Registered QR landmarks and optional device GPS help users establish a starting location. A graph-based routing module previews paths between mapped nodes, subject to physical verification. Administrators can maintain building coordinates, venues, facility records and QR positions from a dedicated interface.

The teaching timetable module connects academic schedules with navigation. Lecturers can upload and review timetables before publishing them for a programme, year and semester. Students select their own academic profile and access the relevant teaching schedule, course information, lecturer details and linked classroom locations.

The solution is intended to reduce wayfinding difficulties, improve the student and visitor experience and support digital transformation at MKU. These benefits are intended outcomes rather than measured impact claims.

## Objectives

- Build an interactive, searchable web map of MKU Main Campus.
- Interpret natural-language campus questions and connect responses to map locations.
- Support QR-based location anchoring and permission-based GPS.
- Maintain reliable facility, building and venue information through administrative tools.
- Integrate standard teaching timetables with student profiles and campus navigation.
- Evaluate location lookup accuracy, timetable extraction, functionality, usability and navigation efficiency.

## Key features

| Module | Functionality |
| --- | --- |
| Campus map | Searchable buildings and facilities, map markers, street/satellite views and location details. |
| Campus AI assistant | Directory-grounded location lookup, facility information, today's classes, next class and direct map actions. |
| Route preview | Dijkstra shortest-path computation over a stored campus graph; routes require real-world validation. |
| QR location anchoring | Look up registered codes; scan QR images on compatible browsers; linked QR positions can follow building coordinates or be separately surveyed. |
| Student dashboard | A registration-number or email login with password, editable programme/year/semester and teaching schedule. |
| Teaching timetable | Import images, PDF, CSV, XLSX or TXT; review extracted course, day, time, venue and lecturer before publication. |
| Lecturer administration | Publish a teaching schedule for a specific cohort; create or edit building and venue records. |
| Super administrator | Provision lecturer accounts and import supplied legacy building/venue records. |
| Data persistence | PostgreSQL stores application state and user accounts across service restarts when the original volume is retained. |

**Scope:** teaching timetables only. Examination schedules and automatic examination countdowns are excluded from this release.

## System architecture

The system follows a client-server architecture. The frontend communicates with the Express API, which performs authentication, campus search, timetable processing and navigation calculations. PostgreSQL persists the campus dataset and accounts. OCR is performed in the browser, and hosted AI is optional.

```mermaid
flowchart TD
    S["Students / campus users"] --> UI
    L["Lecturer / administrator"] --> UI
    subgraph Client["Browser — React + TypeScript"]
        UI["Dashboard · Campus map · AI chat · Admin panel"]
        OCR["Timetable OCR / file parsing"]
        GPS["Browser GPS / QR input"]
        UI <--> OCR
        UI <--> GPS
    end
    UI <-->|"REST / JSON · JWT"| API
    UI <-->|"Map tiles"| Tiles["OpenStreetMap / imagery providers"]
    subgraph Backend["Node.js / Express"]
        API["REST API + role checks"]
        AI["Campus assistant / intent matching"]
        NAV["Dijkstra graph routing"]
        TT["Teaching timetable service"]
        DIR["Campus directory / QR service"]
        API --> AI
        API --> NAV
        API --> TT
        API --> DIR
        AI --> TT
        AI --> DIR
        AI -.->|"Optional interpretation"| LLM["Hosted AI provider"]
        AI --> DBL["Database service"]
        NAV --> DBL
        TT --> DBL
        DIR --> DBL
        API --> DBL
    end
    DBL <-->|"SQL / JSONB"| DB[("PostgreSQL 16")]
```

### Key data flows

1. **Location query:** user prompt → API → directory/venue match → building ID and coordinates → map action.
2. **Timetable publication:** uploaded file → browser OCR/parsing → lecturer review → cohort selection → publication → corresponding student schedule.
3. **QR location:** code lookup → stored or building-linked coordinates → map anchor; physical code placement needs surveying.
4. **Route preview:** selected graph nodes → Dijkstra algorithm → route visualization.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Map interface | Leaflet, OpenStreetMap street tiles, third-party imagery |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16, relational user table and JSONB campus state |
| Assistant | Local rule-based/alias matching and schedule lookup; optional Groq or Kognitiv interpretation |
| Routing | Dijkstra algorithm and geographic distance calculation |
| File processing | Browser OCR, timetable grid parser, CSV/XLSX/PDF handling |
| Authentication | JWT-based sessions, password hashing and server-side role checks |
| Deployment | Docker, Docker Compose |
| Testing | TypeScript compiler, Node.js test runner, HTTP integration tests with in-memory fixtures |

The implemented stack differs from the originally proposed FastAPI/PostGIS/Rasa approach. This README describes the actual React/Express/PostgreSQL implementation; the assistant is not a custom-trained Rasa model.

## Project structure

```text
smart-campus-navigation/
├── src/
│   ├── components/           # Map, assistant, dashboards, admin and timetable UI
│   ├── gridTimetable.ts       # Grid and merged-cell extraction
│   ├── scheduleParser.ts      # Structured timetable parsing
│   ├── timetableFile.ts       # Browser file processing
│   └── App.tsx
├── server/
│   ├── ai.ts                # Campus assistant
│   ├── auth.ts              # Authentication and access control
│   ├── db.ts                # Persistence and campus directory
│   ├── navigation.ts        # Graph navigation
│   ├── routes.ts            # REST API
│   └── timetable.ts         # Teaching schedule logic
├── data/                    # Campus building and venue seed/import CSVs
├── tests/                   # Automated tests and OCR fixture
├── docs/                    # Presentation, evidence and screenshots
├── demo/                    # Synthetic example timetable
├── server.ts
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── package.json
└── README.md
```

## Installation

### Requirements

- Docker Desktop or Docker Engine with Compose
- For Windows: Docker Desktop running Linux containers (WSL 2 backend recommended)
- Sufficient free disk space for image builds and PostgreSQL data; allow approximately 15–20 GB of headroom
- Internet access for the initial build, external map tiles and first-time OCR assets
- Node.js 22+ and npm for local development or running the test scripts

### 1. Obtain the project

Clone the GitHub repository using its **Code → HTTPS** clone URL, or download and extract the source archive. Open a terminal in the directory containing `docker-compose.yml`.

### 2. Configure environment variables

On a fresh Windows installation, run in PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

For macOS/Linux, use `cp .env.example .env` and edit the file.

| Variable | Purpose |
| --- | --- |
| `POSTGRES_PASSWORD` | Your own random database password. Use alphanumeric characters for the supplied Compose URL. |
| `JWT_SECRET` | A random secret of at least 32 characters. |
| `BOOTSTRAP_ADMIN_EMAIL` | Email for the first super administrator. |
| `BOOTSTRAP_ADMIN_NAME` | Display name for that administrator. |
| `BOOTSTRAP_ADMIN_PASSWORD` | A strong initial password of at least 12 characters. |
| `DATABASE_URL` | Required for local Node development; Compose supplies its internal URL automatically. |
| `GROQ_API_KEY` / `KOGNITIV_API_KEY` | Optional hosted interpretation. Leave blank for the local assistant. |

Never commit `.env`, database exports containing private data, real user credentials or API keys. Bootstrap settings create an account; changing them does not reset an existing account's password. Remove bootstrap credentials from the environment after initial provisioning.

### 3. Start the application

```powershell
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 app
```

Open [http://localhost:3000](http://localhost:3000). Health check: [http://localhost:3000/api/health](http://localhost:3000/api/health).

### Existing installation (preserving campus data)

Back up your existing database and retain the original `.env` and Compose project name. Use the original project name for rebuilds, so the existing PostgreSQL volume is reused.

For the previously configured Windows installation that uses the `campus-builder` builder:

```powershell
docker compose -p smart-campus-navigation-system build --builder campus-builder app
docker compose -p smart-campus-navigation-system up -d --no-build
docker compose -p smart-campus-navigation-system ps
```

Use the second command only after the build succeeds. This builder is specific to that installation; fresh installations can use the standard Compose command above. Do not delete the database volume or run `docker compose down -v`.

If Docker reports **Disk full** or fails during image export, free storage on the Windows host, restart Docker Desktop and retry. Avoid factory reset or deleting PostgreSQL volumes.

### Local development

With Node.js installed and a running PostgreSQL instance reachable via the configured `DATABASE_URL`:

```bash
npm ci
npm run lint
npm test
npm run dev
```

Do not run local Node and the Docker app simultaneously on port 3000.

## Demonstration

A synthetic CSV is provided at [demo/teaching-timetable.csv](demo/teaching-timetable.csv). It uses illustrative course/lecturer labels, not official MKU timetable information.

1. Sign in using the locally configured administrator account.
2. Choose Teaching timetables and select a distinct demonstration programme, year and semester (e.g. **BSCCS AI Demo / 3 / 1**) so you do not replace a real cohort’s timetable.
3. Upload the sample CSV, inspect venue matches and publish the teaching timetable.
4. Register a separate demo student account using a fictional registration number and email you control for demo use. Select the same academic profile.
5. Open Timetable and confirm the published classes appear.
6. Ask the assistant **“Where is IT LAB IV?”** and inspect the returned building pin.
7. Ask **“What classes do I have today?”** or **“Where is my next class?”** (results depend on the current date/time).
8. Change the student's year to 2 and confirm they do not see the year-3 publication.
9. In a disposable demonstration database, edit a building-linked QR landmark and observe the building-linked coordinate behavior. Use surveyed positions for real deployment.

See the [demonstration guide](demo/README.md) and [presentation notes](docs/PROJECT_PRESENTATION.md).

## Screenshots

Add authentic screenshots from a successful application run to [docs/screenshots/](docs/screenshots/). The [screenshot checklist](docs/screenshots/README.md) supplies recommended filenames, captions and Markdown snippets for embedding them here.

Screenshot evidence is intentionally pending until the project owner captures the application locally.

## Testing and validation

| Automated test scenario | Result |
| --- | --- |
| Workbench import preserves building data and is idempotent | PASS |
| Teaching timetable grid and merged-cell extraction (seven sessions) | PASS |
| Quoted CSV and unmatched venue handling | PASS |
| AI exact-room lookup and unknown-location handling | PASS |
| Building-linked QR synchronization | PASS |
| Manual QR position preservation and unverified landmark handling | PASS |
| HTTP authorization, cohort publication, read-only student access, AI and scope enforcement | PASS |

**Actual automated execution:** 7 passed, 0 failed; TypeScript type check also passed. See the raw [test output](docs/automated-test-results.txt) and [validation report](docs/TEST_REPORT.md).

Tests were rerun using compiled TypeScript and Node.js 24 in an isolated fixture environment, not a live campus deployment. The standard repository command is `npm test`. Browser OCR, live PostgreSQL persistence, current laptop deployment and physical navigation still require independent end-to-end validation.

## Known limitations

- Building and QR coordinates must be verified on site before being treated as exact. Room pins represent the parent building, not indoor GPS.
- Stored graph edges and route distances are not fully surveyed; routing is a preview rather than a guarantee of a safe or accessible path.
- QR plaques need verified physical placement; unmapped QR records cannot be used for location anchoring.
- OCR quality depends on image clarity and timetable layout; extracted entries require human review.
- Local intent matching has limited coverage of unfamiliar wording and languages. Hosted AI is optional and depends on availability.
- Base map tiles, hosted interpretation and first-use OCR assets depend on internet connectivity.
- The current application requires authenticated access; a dedicated public visitor mode and institutional integration are not implemented.
- No measured campus-wide reduction in travel time, usability score, or institutional production readiness has been established.
- JSONB state and prototype authentication need further security, scalability and privacy review before real student deployment.

## Personal contributions

My contributions to the project include:

- Defining the campus-specific navigation problem and refining the research objectives and feature requirements.
- Providing and checking existing MKU Workbench building and venue records for integration into the PostgreSQL-based application.
- Reviewing timetable image structures and specifying cohort matching and editable academic year requirements.
- Manually correcting campus building coordinates and identifying the discrepancy between updated building pins and older QR markers.
- Running Windows/Docker builds, checking the running containers and reporting map-provider, QR and deployment errors during iterative debugging.
- Refining the project scope to focus on normal teaching schedules and the integrated navigation assistant.

This section describes documented project involvement; any additional code contributions should be added only if personally completed and supported by commits or other evidence.

## Future improvements

- Conduct a physical campus survey and rebuild the pedestrian graph with measured entrances, paths and accessibility attributes.
- Verify all room/floor mappings, deploy physical QR plaques and test scans across devices.
- Perform usability studies with students, staff and visitors; measure task completion time and location lookup accuracy.
- Evaluate a broader multilingual natural-language assistant with a curated campus dataset.
- Improve OCR confidence indicators, correction workflows and support for more timetable layouts.
- Introduce versioned campus data, a normalized spatial schema or PostGIS where justified, and audit logs.
- Add secure institutional authentication, stronger access controls, backup automation and deployment monitoring.
- Explore offline campus data access, and consider additional academic scheduling modules in later releases.

## Project context and attribution

Academic project for Mount Kenya University, School of Computing and Informatics. The repository is an independent academic implementation, not an officially deployed university service.

Map data and imagery are attributed to the relevant providers in the application. Use the supplied campus data only with appropriate authorization; do not publish personal student data or live credentials. No software license is claimed here; add a chosen license only after confirming all contributors' rights and university requirements.
