# Functional test report

## Execution

The QR-patched source available in the project workspace was type-checked and its seven automated tests were executed for this documentation package on 28 December 2026 (conversation date context). Node.js v24.24.0 was available in the test workspace; the project's Dockerfile targets Node.js 22. The test environment contained dependencies copied from a Windows archive, so native platform-specific bundler dependencies were not suitable for a standard frontend production build. The test suite was compiled with TypeScript and run with the Node.js test runner instead.

| Check | Observed result |
| --- | --- |
| TypeScript type check | Exit code 0 |
| Automated tests | 7 total |
| Passed | 7 |
| Failed | 0 |
| Skipped | 0 |
| Cancelled | 0 |

Raw result: [automated-test-results.txt](automated-test-results.txt).

## Reproduction

Normal repository workflow, after clean dependency installation for your platform:

```bash
npm ci
npm run lint
npm test
```

Actual equivalent commands in the documentation workspace:

```bash
node node_modules/typescript/bin/tsc --noEmit
mkdir -p .test-build
node -e "require('fs').writeFileSync('.test-build/package.json', '{\"type\":\"commonjs\"}')"
node node_modules/typescript/bin/tsc --target ES2022 --module commonjs --moduleResolution node --esModuleInterop --skipLibCheck --outDir .test-build --noEmit false tests/system.test.ts
node --test .test-build/tests/system.test.js
```

The test fixture does not access or alter a live PostgreSQL database. The TypeScript output directory is temporary; exclude it from Git.

## Test scope

| Scenario | What it checks |
| --- | --- |
| Workbench import | Existing buildings stay present; supplied coordinates and room details import; repeated import is idempotent. |
| Grid timetable | Supplied OCR-output fixture yields seven rows and expected day/time boundaries; uncertain venue remains unresolved. |
| CSV | Quoted course names are parsed correctly; unknown room is preserved without an invented ID. |
| AI location | Exact venue lookup returns the expected stored building and map action; unknown location gets no fabricated action. |
| Linked QR | QR follows updated coordinates of its associated building. |
| Manual QR | Independently entered coordinates survive building edits; standalone unverified QR remains unmapped. |
| API integration | Authentication, student/admin permissions, invalid coordinates, teaching publication, cohort isolation, read-only published schedules, assistant endpoint and excluded examination routes. |

## Demonstration data check

The synthetic CSV was parsed separately against the imported campus fixture: all five rows were parsed and all five matched a stored room and parent building. This is a fixture check, not a physical location survey.

## Pending live verification

- Docker production build and service startup on the project owner's Windows laptop after freeing disk space.
- Persistence after restarting the real PostgreSQL service and verifying the correct original volume.
- Map tile rendering and accurate placement of all markers in the browser.
- Actual timetable image upload/OCR and administrator review across representative formats.
- Physical survey of building entrances, QR plaque locations and walkway graph.
- Live usability assessment with consenting campus users and production security/privacy review.

Passing the fixture tests does not establish that the campus locations or routes are physically accurate or that the application is production-ready.
