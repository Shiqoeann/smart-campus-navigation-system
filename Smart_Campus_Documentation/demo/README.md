# Demonstration dataset

The CSV in this directory is synthetic and intended for testing only. Course codes and lecture names are illustrative. Venue names are drawn from the supplied campus venue CSV; coordinates and exact physical positions must be verified locally.

## Setup

- Programme: BSCCS AI Demo (use a distinct label to avoid changing a real cohort)
- Year: 3
- Semester: 1
- Registration example: DEMO-STUDENT-001 (fictional; register the account yourself)
- Lecturer: create a test lecturer using the super-admin portal.
- Passwords: choose your own strong credentials locally, never commit them.

Import `teaching-timetable.csv` in the lecturer Teaching timetables page, review all five rows and publish in a test environment. Use the same cohort in a demo student's academic profile, then change the student's year to 2 to test isolation. Do not overwrite an actual cohort's timetable: use a distinct demo programme if working against your usual database.

## Demo prompts

- Where is IT LAB IV?
- Find the library.
- Where is CC 1?
- What classes do I have today?
- Where is my next class?
- Where is an unknown test venue?

Expected outcomes: known rooms produce their stored building location and floor information where available; unknown locations should not produce fabricated map pins. Class-time responses depend on the actual day/time (Africa/Nairobi).
