# Project presentation — Smart Campus Navigation System

**Full title:** AI-Powered Smart Campus Navigation System with Interactive Map and Chatbot  
**Case study:** Mount Kenya University, Main Campus, Thika  
**Context:** Bachelor of Science in Computer Science academic project

## 1. Problem statement

Students, staff and visitors at a university need to locate lecture halls, laboratories, offices and support facilities. At a complex campus such as MKU Main Campus, unfamiliar venues and changes in schedules or facility information may lead to confusion, delays and repeated requests for assistance. Static maps and signage cannot easily respond to individual location questions or connect a teaching timetable directly to the corresponding classroom.

The project addresses this gap by providing a single digital platform for campus-specific location search, visual guidance and conversational assistance.

## 2. Proposed solution

Develop a mobile-responsive web application that combines an interactive campus map with an intelligent, database-grounded assistant. The assistant interprets natural-language location and timetable questions, retrieves matching campus records and provides a map action for the identified building. QR landmarks and GPS can help establish location, while a stored pedestrian graph supports route previews. Administrators maintain the campus directory and publish normal teaching timetables for defined cohorts, allowing students to access their relevant classes and venue information.

**Innovation:** The system connects three normally separate information needs — campus wayfinding, conversational assistance and teaching schedules — in one workflow. It prioritizes verified directory data rather than allowing an AI provider to invent coordinates.

## 3. General objective

Design and develop an intelligent campus navigation system that provides location discovery, visual directions and context-aware information to campus users at MKU.

### Specific objectives

- Develop an interactive campus map with searchable points of interest.
- Deliver an assistant that understands common campus queries and links answers to stored locations.
- Integrate QR anchoring and permission-based GPS.
- Provide administrative management of building, room and facility information.
- Connect normal teaching timetables to programme, year and semester.
- Evaluate navigation accuracy, response quality, extraction accuracy and usability through controlled testing.

## 4. System architecture

The architecture diagram is in the root README. Present it from the browser down to the REST API, application services and PostgreSQL. External map tiles and optional AI interpretation are separate dependencies. Explain that timetable OCR takes place in the browser before an administrator reviews and publishes the entries.

## 5. Live demonstration script

| Step | Show | Explain |
| --- | --- | --- |
| 1 | Student login / dashboard | Authentication separates students from administrators; the student chooses their own academic year. |
| 2 | Campus map | Stored buildings and room associations drive pins; street/satellite views aid orientation. |
| 3 | AI assistant: “Where is IT LAB IV?” | Directory matching retrieves the parent building and floor; the map action selects that building. |
| 4 | Admin timetable uploader | Upload the synthetic CSV (or a clear, authorized image), review extracted classes and publish to a chosen cohort. |
| 5 | Matching student's timetable | Show unit, time, venue and lecturer; the other cohort must not inherit this publication. |
| 6 | QR location | Explain building-linked vs independently surveyed QR position and demonstrate only a mapped test QR. |
| 7 | Tests and limitations | Show real test evidence and identify the physical survey, live deployment and usability tests still pending. |

Do not present unsurveyed route previews as physically verified directions. Avoid real student names, registration numbers, credentials or timetable details in a public demonstration.

## 6. Actual verification evidence

- TypeScript compiler: no errors.
- Seven automated test cases: seven passed, zero failed, using isolated in-memory fixtures.
- The OCR grid/extraction test uses a fixture derived from a supplied teaching timetable screenshot: seven sessions were recovered by the test pipeline. A partially readable venue remained unresolved instead of being guessed.
- Authorization and cohort tests exercise actual Express endpoints.
- Production Docker deployment, live database restart, physical navigation and campus user studies require separate validation.

## 7. My personal contribution — presentation talking points

“I focused on identifying the specific navigation challenges at MKU, refining the requirements around building and venue information, and connecting the normal teaching timetable to the campus map. I supplied existing database exports, reviewed timetable structures, corrected campus coordinates manually and tested the application in Windows and Docker. During testing, I identified issues involving the map background, QR markers and deployment, and used those findings to refine the system.”

This statement is based on documented involvement in the project discussion. Add any independently implemented modules, code or research contributions you can substantiate. Do not claim sole authorship of team or AI-assisted code.

## 8. Known limitations and future work

Current limitations include unverified campus route graphs, building-level rather than indoor positioning, variable OCR accuracy, internet dependencies, limited assistant interpretation and the need for campus-wide user evaluation. The prototype uses a JSONB campus state model and needs further production security work.

Next priorities are a coordinate and pathway survey, QR deployment, representative usability testing, multilingual query evaluation, OCR confidence and validation, institutional access controls and scalable spatial data management. Examination scheduling is outside the current release.

## 9. Short GitHub/panel project pitch

The AI-Powered Smart Campus Navigation System is a campus-specific web application designed for Mount Kenya University's Main Campus. It combines an interactive map, a database-grounded assistant, QR location anchoring and lecturer-managed teaching timetables to help campus users locate buildings and classroom venues. The system is designed to reduce dependence on manual directions through conversational search and visual map guidance, while giving administrators control over the accuracy of maintained campus data. Functional tests have passed; real-world navigation and user experience remain subjects for further validation.
