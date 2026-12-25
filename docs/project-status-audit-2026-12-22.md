# Job Tracker — status audit and Craft preparation

Audit date: December 22, 2026 (local session began December 21 Eastern). Read-only inspection; this report is the only new repository artifact. No application code, external records, commits, deployments or scope changed.

## 1. Executive project summary

Job Tracker helps individual job seekers organize applications, résumés and application progress. It is an existing full-stack portfolio application, not an unfinished greenfield project. Phase 7 is historically complete within its bounded scope. Portfolio Version 1.0 has four approved required follow-ups: friendly download errors, drag-and-drop uploads, targeted API tests, and a small Playwright suite. The first is locally implemented, committed and tested; three remain. Custom domain and owned email-domain authentication remain optional.

Local HEAD: `3897af9b56c79bf08c7bd641234cbee94029b7d4`, download error handling. Pre-existing working change: `docs/release-checklist.md`, correcting the regression-test record. It was preserved. Current production revision was not independently checked. Historical owner-confirmed Phase 7 deployment was `9364fda3`; do not treat local HEAD as deployed.

### Sources and evidence limits

- [Working Google tracker](https://docs.google.com/spreadsheets/d/1pncEhZuefyOP7FU9hBQFHnivtTeNB_sdAcVh6731L3w/edit): fetched December 22, modified December 22; hydrated export includes Project Plan and Remaining & Deferred Work. Every task row in both returned tabs is preserved below. Native sheet metadata was not separately enumerated; additional hidden tabs cannot be ruled out.
- [Original Notion checklist](https://app.notion.com/p/3d562461184f8055a298ff31d87e8de2): fetched December 22. Earlier phase checklists and scope notes are historical evidence, not proof of current hosted behavior.
- Repository `/Users/zackcampanelli/Desktop/Job_Tracker`: README, package manifests, release record, CI, schema/migration inventory, relevant controllers, middleware, résumé UI/API and test inventory, recent history and working diff.
- Craft: read existing Projects, Milestones and Tasks collection records and linked Portfolio, Authentication and download-error documents. No writes. One initial source-note document-ID read failed; reading returned canonical block IDs succeeded.
- This is a project-status audit, not an exhaustive line-by-line correctness or security audit. No credentials were read. Database migrations, provider settings, backup restoration, browser walkthroughs and live delivery were not rerun.

## 2. Technology stack and architecture

Browser → React/Vite frontend → Express JSON API → Prisma → PostgreSQL. Uploaded files remain on backend storage; avatars are publicly served and résumé preview/download routes use session and owner checks.

Frontend manifest: React 19, TypeScript 5.9, Vite 8, Tailwind 4, React Router 7, React Hook Form/Zod, Sonner, React-PDF, Chart.js/Recharts and dnd-kit. dnd-kit supports application interactions; its presence does not implement résumé file drops. Feature folders contain UI and API functions; shared components, routes, context and helpers support them. Routes and PDF preview load lazily.

Backend manifest: Express 5, TypeScript 6, Prisma 7 with PostgreSQL adapter, bcrypt, JWT, Zod, Multer, Helmet, CORS, express-rate-limit and Brevo email. Manifest ranges describe declared dependencies, not audited installed or production versions; frontend test runner actually reported Vitest 4.1.12.

Authentication uses an HttpOnly cookie, Secure in production, SameSite=Lax, path `/api`. Protected middleware verifies JWT user/session version against the user record. Mutating API requests pass trusted-Origin checks. Application and résumé controller queries include user ownership. Password-reset tokens, session invalidation and account cleanup exist. This inspection verifies implementation presence, not a new assurance claim about every branch.

Schema models: User, PasswordResetToken, JobApplication, ApplicationActivity, Resume, UserProfile, UserPreferences and FileDeletionTask. Statuses: APPLIED, INTERVIEW, OFFER, REJECTED. Activity history and application milestone timestamps support statistics. Preferences include default résumé, theme and public-profile toggle; a stored auto-status preference alone does not imply automatic updates. Versioned SQL migrations include session version, cleanup queue and default résumé. `DATABASE_URL` configures runtime; `DIRECT_URL` configures migrations. Production application of migrations is unverified.

Implemented functionality includes registration/login/logout/reset/change password; account/profile/preferences management; application CRUD and status tracking; dashboard/analytics/activity; résumé upload/delete/default selection, owner download and PDF preview; public-profile sharing; themes and responsive layouts. File-picker upload accepts PDF/DOC/DOCX; preview support is PDF only. Automatic status updates, MFA, deactivation and market feeds remain excluded features.

Vitest tests cover frontend helpers/components/forms and backend validation/controllers/routes/services. Supertest is available. Separate database configuration includes only database tests; fast config excludes them. CI installs dependencies, builds backend, then runs root check (lint, frontend build and both fast suites); database and browser tests are not CI gates. Node is pinned to 22.15.1. Backend build generates Prisma and type-checks, rather than compiling a server bundle.

Deployment documentation targets Vercel frontend with API/uploads rewrites to Railway, Railway backend build/migrate/start, PostgreSQL and persistent upload storage. Actual provider settings, mounted volume, current migration status and deployment revisions were not verified. Keep database and file backups separate as documented in `docs/backup-and-restore.md`.

## 3. Spreadsheet audit findings

Project Plan has 53 task rows: 29 Complete, one In Progress, three Not Started, two Optional and 18 Out of Scope. Remaining & Deferred has 32 rows: two completed housekeeping items plus 30 follow-ups (one locally complete required task, three open required, two optional and 24 excluded). Many rows repeat the same work across tabs; never sum both sheets as unique tasks.

The later tab explicitly preserves the December 13 approved scope. Project Plan uses older Deferred workstream names for now-required tasks. P1/P2 is historical classification, not a reliable current release filter. Keep original status and scope separately from audit recommendations. No completion dates should be inferred from blank spreadsheet dates.

## 4. Complete milestone inventory

| Milestone | Objective / tasks | Status, priority, scope | Criteria and evidence | Outstanding / readiness |
|---|---|---|---|---|
| Phase 1 — Before inviting users (historical) | Baseline validation, protected files, configuration and headers | historically completed; high; historical required | Checked Notion phase, current middleware/controller/config presence | Historical provider credential removal cannot be reverified from code; do not reopen automatically |
| Phase 2 — Authentication improvements | Cookies, sessions, reset-token and account lifecycle | historically completed; high; historical required | Notion phase; authCookie, authMiddleware, csrfMiddleware, auth tests | Craft Authentication milestone still todo; task complete alone does not establish all criteria |
| Phase 3 — File/data reliability | Cleanup and documented separate DB/file recovery | historically completed bounded scope; high | Notion phase, cleanup service tests, schema queue, backup document | No fresh restore verification; automation/storage remain excluded |
| Phase 4 — Deployment/maintenance | Setup docs, Node pin, CI, dependency maintenance | historically completed bounded scope; high | README, .nvmrc, CI, historical checklist | Current hosting and dependency health not freshly assessed; domains optional |
| Phase 5 — Targeted testing | Existing risk-focused tests and live walkthrough | historically completed bounded scope; high | Release record and Notion phase | Historical walkthrough is not a fresh production check |
| Phase 6 — Product features | PDF/defaults/theme/dashboard/sharing | historically completed bounded scope; high | Feature tree, schema and Notion checklist | Non-PDF previews and extra sharing verification excluded |
| Phase 7 — Performance/polish | All completed Project Plan rows below | completed; high; historical required | Commits b806b7de, fada37e6, 003ad7ee, d730c66a, 9364fda3 and 21d5fc4f; owner-confirmed checks | Ready within recorded limits, not exhaustive accessibility/device certification |
| Portfolio Version 1.0 | Four approved follow-ups; two optional links | in-progress; high; Required | All four local deliverables verified, relevant checks passing, final deployment/smoke evidence recorded | 1/4 local tasks complete; three todo; production readiness unconfirmed |

Recommend retaining existing Craft Phase 7, Authentication Improvements and Portfolio Version 1.0 milestones. Preserve Phases 1–6 as historical sections in the project source document; adding six milestone records is unnecessary unless wanted. No separate backlog milestone is needed. Optional tasks must not block Portfolio completion.

## 5. Complete task inventory

The following inventories preserve every spreadsheet task, including duplicate representations. IDs are report references, not new external tasks. Statuses are normalized; deferred means `todo` with scope outside current release, not cancelled. Priorities below are recommendations: historical P1 → high, other historical rows → medium; excluded items → low. No urgent or blocked item is established.

For historical completed tasks: remaining implementation effort is 0 within recorded scope, dependencies are none outstanding, and completion criteria are the bounded task wording plus the Phase 7 record (not a fresh retest). Historical manual observations are owner-reported. For excluded work: acceptance criteria and estimates remain unapproved until reactivated; do not implement from these titles alone. Each row's spreadsheet note provides its description, progress and trigger. Shared conventions supply fields without inventing per-task evidence.

### Project Plan — all task rows

| ID | Task / description and bounded criteria | Milestone | Source status → normalized | Priority | Scope | Progress / verification | Remaining / dependency / effort |
|---|---|---|---|---|---|---|---|
| P10 | Practical keyboard pass across core pages | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P11 | Verify Discard changes dialog: Tab, Escape, Keep editing | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P12 | Check accessible names on reviewed icon controls | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P13 | Check labels, errors and focus in core forms | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P14 | Fix identified contrast issues and check theme switching | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P15 | Verify preview eye icon in both themes and locations | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P16 | Check Chrome mobile layout at 390 CSS pixels | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P17 | Test tablet layout: navigation, forms and tables | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P18 | Test desktop layout: dashboard, charts and PDF modal | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P19 | Additional Safari and physical-device checks | Phase 7 | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P20 | Repeat public-profile invalid/missing/disabled checks | Phase 7 | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P21 | Repeat full Copy/View/LinkedIn/X/email walkthrough | Phase 7 | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P22 | Set polished app-wide title and description | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P23 | Add and verify a working app favicon | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P24 | Add app-wide sharing image and Open Graph metadata | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P25 | Verify deployed preview with LinkedIn Post Inspector | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P26 | Return friendly JSON with HTTP 404 for unknown API routes | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P27 | Lazy-load routes with a useful loading fallback | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P28 | Load the PDF viewer only when needed, if worthwhile | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P29 | Compare production bundle sizes and check route loading | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P30 | Review background images and compress if worthwhile | Phase 7 | Complete → completed | medium | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P31 | Fix remaining formatting in files touched during Phase 7 | Phase 7 | Complete → completed | medium | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P32 | Review stale placeholders and unfinished visible controls | Phase 7 | Complete → completed | medium | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P33 | Update release checklist and known limitations | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P34 | Run existing lint, builds and fast tests; fix failures | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P35 | Run guarded database tests against job_tracker_test only | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P36 | Deploy and record frontend/backend revisions tested | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P37 | Live smoke check: login persistence and core pages | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P38 | Live PDF preview: open, close and reopen | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P39 | Native dialog keyboard containment and focus return | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P40 | Send session cookie with React-PDF preview requests | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P41 | Add test dialog methods; four CancelModal tests passed | Phase 7 | Complete → completed | high | Required | Historical Phase 7 record / relevant commits listed above | None / none / 0 h bounded scope |
| P42 | Serve profile-specific preview metadata and images | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P43 | Advanced image optimization and delivery infrastructure | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P44 | Repository-wide formatting overhaul | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P45 | Add a small Playwright browser regression suite | Portfolio / backlog | Not Started → todo | medium | Required | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P46 | Broaden API coverage when bugs or changed behavior justify it | Portfolio / backlog | Not Started → todo | medium | Required | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P47 | Load testing when usage or performance justifies it | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P48 | Automatic application-status updates | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P49 | Multi-factor authentication and recovery flows | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P50 | Temporary account deactivation | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P51 | Live job-market data and market outlook | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P52 | Drag-and-drop resume uploads | Portfolio / backlog | Not Started → todo | medium | Required | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P53 | Non-PDF resume previews | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P54 | Automate backups further if manual maintenance is difficult | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P55 | More file-cleanup infrastructure if a concrete issue appears | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P56 | Move uploads to object storage if growth or scaling requires it | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P57 | Structured production logging when troubleshooting requires it | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P58 | External error monitoring when ongoing usage justifies it | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P59 | Configure a custom domain if wanted | Portfolio / backlog | Optional → todo | medium | Optional | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P60 | Authenticate an owned email-sending domain when configured | Portfolio / backlog | Optional → todo | medium | Optional | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P61 | Friendly download-error toast for expired/missing downloads | Portfolio / backlog | In Progress → completed (local) | medium | Required | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |
| P62 | Distributed rate limiting if backend instances increase | Portfolio / backlog | Out of Scope → todo | medium | outside current release | See reconciled follow-up inventory below | See follow-up inventory; no implementation inferred |

### Remaining & Deferred Work — all task rows

Rows retain source estimates for context; those estimates are not freshly measured remaining effort. For completed work the remaining implementation estimate is zero. For excluded tasks the estimate applies only if later approved. Sequence applies only to the four required tasks (1 downloads, 2 drops, 3 API, 4 Playwright).

| ID | Task | Milestone / scope | Source → audit status | Priority / sequence | Description, progress, acceptance context and remaining trigger | Evidence / dependencies | Estimate |
|---|---|---|---|---|---|---|---|
| R7 | Commit the completed release documentation | Historical housekeeping / Required | Complete → completed | low / — | Committed as 21d5fc4f. Phase 7 verification record is saved; working tree verified clean. | See task-specific evidence below; no prerequisite established | 0 h remaining |
| R8 | Update the original Notion Phase 7 statuses | Historical housekeeping / Required | Complete → completed | low / — | Notion updated: completed scope checked off; Safari/device and repeat sharing checks explicitly deferred. | See task-specific evidence below; no prerequisite established | 0 h remaining |
| R9 | Add individual browser-tab titles | Historical backlog / outside current release | Out of Scope → todo | low / — | App-wide title is complete. Add page-specific titles only if you want another small polish task. | Spreadsheet planning note only; not independently established; no prerequisite established | 1–2 h |
| R10 | Lengthen the social-sharing description | Historical backlog / outside current release | Out of Scope → todo | low / — | Optional: resolve LinkedIn Post Inspector’s minor description-length warning; live preview already works. | Spreadsheet planning note only; not independently established; no prerequisite established | 15–45 min |
| R11 | Show friendly résumé download errors | Portfolio Version 1.0 / Required | Complete → completed | high / 1 | Implemented and locally verified. Three focused regression tests, TypeScript and lint pass. Not yet committed or deployment-verified. | See task-specific evidence below; no prerequisite established | 0 h remaining |
| R12 | Check Safari and additional real devices | Historical backlog / outside current release | Out of Scope → todo | low / — | Chrome mobile/tablet/desktop layouts passed. Add coverage when wanted or when users report device-specific issues. | Spreadsheet planning note only; not independently established; no prerequisite established | 1–3 h |
| R13 | Perform deeper accessibility and screen-reader auditing | Historical backlog / outside current release | Out of Scope → todo | low / — | Practical accessibility pass is complete. Extra contrast, hover and screen-reader cases remain optional. | Spreadsheet planning note only; not independently established; no prerequisite established | 6–12 h |
| R14 | Check the populated Application Velocity description | Historical backlog / outside current release | Out of Scope → todo | low / — | Verify its accessible description using recent application data. Implementation is already present. | Spreadsheet planning note only; not independently established; no prerequisite established | 30–90 min |
| R15 | Repeat public-profile unavailable-state checks | Historical backlog / outside current release | Out of Scope → todo | low / — | Only when relevant code changes justify it. Phase 6 already records logged-out viewing and disabled-profile behavior. | Spreadsheet planning note only; not independently established; no prerequisite established | 30–60 min |
| R16 | Repeat the complete sharing-link walkthrough | Historical backlog / outside current release | Out of Scope → todo | low / — | Copy, View profile, LinkedIn, X and email. Optional repeat verification when sharing code changes. | Spreadsheet planning note only; not independently established; no prerequisite established | 30–60 min |
| R17 | Serve profile-specific sharing metadata and images | Historical backlog / outside current release | Out of Scope → todo | low / — | App-wide previews are complete. Add only if personalized previews are a useful product goal. | Spreadsheet planning note only; not independently established; no prerequisite established | 12–24 h |
| R18 | Automatic application-status updates | Historical backlog / outside current release | Out of Scope → todo | low / — | Future feature; keep hidden until the actual update behavior is implemented. | Spreadsheet planning note only; not independently established; no prerequisite established | 24–60+ h (scope first) |
| R19 | MFA setup and associated recovery flows | Historical backlog / outside current release | Out of Scope → todo | low / — | Optional security feature. Removing the old placeholder did not implement MFA. | Spreadsheet planning note only; not independently established; no prerequisite established | 16–32 h |
| R20 | Temporary account deactivation | Historical backlog / outside current release | Out of Scope → todo | low / — | Add only if the product needs a reversible alternative to deletion. | Spreadsheet planning note only; not independently established; no prerequisite established | 8–16 h |
| R21 | Live job-market data or dashboard outlook | Historical backlog / outside current release | Out of Scope → todo | low / — | Optional feature; needs a useful data source and a clear benefit for users. | Spreadsheet planning note only; not independently established; no prerequisite established | 12–24 h |
| R22 | Drag-and-drop résumé uploads | Portfolio Version 1.0 / Required | Not Started → todo | medium / 2 | Required; add drag-and-drop using existing upload flow and validation. No new storage infrastructure. | See task-specific evidence below; no prerequisite established | 3–6 h |
| R23 | Preview Word and other non-PDF documents | Historical backlog / outside current release | Out of Scope → todo | low / — | PDF preview is complete. Add other formats only when needed. | Spreadsheet planning note only; not independently established; no prerequisite established | 16–40+ h |
| R24 | Add a small Playwright regression suite | Portfolio Version 1.0 / Required | Not Started → todo | high / 4 | Required; small Playwright suite covering authentication and application create/edit/delete. No exhaustive browser matrix. | See task-specific evidence below; no prerequisite established | 8–16 h |
| R25 | Expand API test coverage | Portfolio Version 1.0 / Required | Not Started → todo | high / 3 | Required; targeted API tests for important endpoints and demonstrated bugs. No arbitrary coverage target. | See task-specific evidence below; no prerequisite established | 6–12 h (first batch) |
| R26 | Add load testing | Historical backlog / outside current release | Out of Scope → todo | low / — | Useful when actual usage or measured performance concerns justify it. | Spreadsheet planning note only; not independently established; no prerequisite established | 6–12 h |
| R27 | Choose a coverage-percentage target if useful | Historical backlog / outside current release | Out of Scope → todo | low / — | Explicitly deferred in Notion Phase 5. Tracker has related test tasks, but no separate percentage-goal row. | Spreadsheet planning note only; not independently established; no prerequisite established | 1–2 h |
| R28 | Automate backups further | Historical backlog / outside current release | Out of Scope → todo | low / — | Only if the documented manual backup process becomes difficult to maintain. | Spreadsheet planning note only; not independently established; no prerequisite established | 4–8 h |
| R29 | Add more file-cleanup infrastructure | Historical backlog / outside current release | Out of Scope → todo | low / — | Only if a demonstrated reliability problem appears. | Spreadsheet planning note only; not independently established; no prerequisite established | 4–12 h (scoped fix) |
| R30 | Move uploads to object storage | Historical backlog / outside current release | Out of Scope → todo | low / — | Consider when growth or multiple backend instances require shared persistent storage. | Spreadsheet planning note only; not independently established; no prerequisite established | 16–32 h |
| R31 | Add structured production logging | Historical backlog / outside current release | Out of Scope → todo | low / — | Useful when troubleshooting becomes difficult with the current logs. | Spreadsheet planning note only; not independently established; no prerequisite established | 4–8 h |
| R32 | Add external error monitoring | Historical backlog / outside current release | Out of Scope → todo | low / — | Useful when ongoing usage justifies monitoring and its maintenance. | Spreadsheet planning note only; not independently established; no prerequisite established | 4–8 h |
| R33 | Configure a custom domain | Portfolio Version 1.0 / Optional | Optional → todo | low / — | Optional; not a Version 1.0 release requirement. | Spreadsheet planning note only; not independently established; no prerequisite established | 1–3 h |
| R34 | Authenticate an owned email-sending domain | Portfolio Version 1.0 / Optional | Optional → todo | low / — | Optional; only if an owned sending domain is configured. Not a Version 1.0 release requirement. | Spreadsheet planning note only; not independently established; owned sending domain | 2–4 h |
| R35 | Use shared/distributed rate limiting | Historical backlog / outside current release | Out of Scope → todo | low / — | Needed if the backend runs across multiple instances. Current limiting is in memory. | Spreadsheet planning note only; not independently established; no prerequisite established | 6–12 h |
| R36 | Tune the PDF viewer size further | Historical backlog / outside current release | Out of Scope → todo | low / — | Only if measured loading performance becomes a problem. The viewer already loads separately and on demand. | Spreadsheet planning note only; not independently established; no prerequisite established | 4–12 h (initial pass) |
| R37 | Advanced image optimization or delivery | Historical backlog / outside current release | Out of Scope → todo | low / — | Only if worthwhile. Existing background images were reviewed and retained. | Spreadsheet planning note only; not independently established; no prerequisite established | 6–16 h |
| R38 | Repository-wide formatting overhaul | Historical backlog / outside current release | Out of Scope → todo | low / — | Optional maintenance work. The approved Phase 7 formatting pass is complete. | Spreadsheet planning note only; not independently established; no prerequisite established | 3–8 h |

### Required task details and proposed acceptance criteria

1. **Friendly résumé download errors — completed locally.** `Frontend/src/features/resumes/components/SingleResume.tsx`, `SingleResume.test.tsx`, `resumeApi.ts`, shared API Blob support; commit `3897af9b`. Specific 401/404 messages, network fallback, pending disabled state, Blob download and URL cleanup are implemented. Three automated error tests exist; success filename/content and duplicate-click scenarios are owner-reported manual checks. All 57 frontend tests passed in this audit. No implementation prerequisite remains. Deployment/live verification remains unconfirmed; allow an estimated 30–60 minutes for release verification, not more feature work.
2. **Drag-and-drop uploads — todo.** `ResumeManager.tsx` currently handles input change and uploads FormData; no drop handlers in that component. Proposed criteria: dropped file reuses existing upload/validation, clear drag feedback, success refresh, readable failures, keyboard/file-picker alternative preserved, PDF/DOC/DOCX rules maintained. Dependency: existing upload API, already present. No new storage needed. Estimate 3–6 hours from tracker.
3. **Targeted API tests — todo for the additional batch.** Existing tests are substantial, so do not label API testing absent. Select important uncovered behavior, such as application CRUD/status owner isolation and error cases, after reviewing existing suites. Proposed criteria: named behaviors exercised through routes where useful, meaningful assertions, deterministic fixtures/mocks, tests pass in the appropriate fast or guarded suite. No arbitrary coverage percentage. Dependency: agreed small behavior list, not completion of drag/drop. Estimate 6–12 hours for first batch.
4. **Small Playwright suite — todo.** No tracked Playwright config/tests or package dependency found. Proposed criteria from approved scope: authentication and application create/edit/delete; isolated disposable data, deterministic setup/cleanup, documented local command, passing small suite. No exhaustive browser matrix. Dependency: usable app/test environment and test account/data strategy; not custom domains. Estimate 8–16 hours. CI integration is a design decision to keep small, not an added release feature.

## 6. Spreadsheet-versus-code and Craft discrepancies

| Source | Discrepancy | Recommended resolution (no changes applied) |
|---|---|---|
| Project Plan | Download errors In Progress; required open count 4 | Align to one locally complete task and three remaining; preserve separate deployment caveat |
| Remaining tab / Notion / release document | Download work described as uncommitted | Record existing commit 3897af9b; keep production verification unknown |
| Craft download Collection record | completed December 21; linked document says in progress December 13 | Retain record and its recorded date; refresh existing source document with code/test evidence |
| Craft Portfolio document | Says 0/4 and task 1 in progress | Update to 1/4 locally complete, 3 todo; retain release-readiness caveat |
| Craft Authentication milestone | todo despite HttpOnly task completed and historical Phase 2 completion | Reconcile broader milestone criteria against historical auth record before marking complete; do not infer readiness from its single task |
| Older Notion backlog | Labels now-required tasks deferred | Retain as history with December 13 current-scope reference |
| Release documentation | Historical Phase 5 preview exclusion beside later implemented PDF preview | Label phase-specific statements as historical to avoid treating preview as absent |
| Dependencies | dnd-kit exists | Do not mark file-drop uploads implemented from package presence |

## 7. Progress and release readiness

- Historical Phase 7: 29 completed task rows of its agreed 29 completed deliverables; excluded checks are not failures. Two additional housekeeping rows are complete in the second sheet. These are not a count of all historical work across Phases 1–6.
- Current required follow-ups: **1/4 locally completed = 25% by task count**, three todo. This is not overall project completion or effort completion. No task has a partial percentage.
- A combined historical-plus-follow-up view would be 30/33 = 90.9% by task count, but mixing those unequal tasks is misleading and should not be the main progress display.
- Two optional tasks. 24 excluded follow-ups in the detailed tab, including 18 represented in Project Plan; do not add those counts together. No confirmed blocked work or cancelled task.
- Remaining implementation estimate: 17–34 hours from the three tracker estimates, plus final release verification/debugging. Learning speed and newly discovered defects can change it.
- Portfolio Version 1.0 is **not yet ready under approved scope**. Local task completion, all current checks, actual deployment revision and live smoke verification are separate gates. Phase 7 remains complete.

Fresh audit validation: frontend Vitest **57 passed across 9 files**, including the three download tests, using pinned Node 22.15.1. Historical Phase 7 record reports 54 frontend, 75 backend fast and 2 guarded database tests, plus lint/builds, owner-confirmed. No database tests, migrations or production writes were executed during this audit. Fresh backend fast suite: **75 passed across 12 files**. The first sandboxed attempt produced 37 listener-related failures (EPERM); rerunning with permission for temporary local listeners passed all 75. These were environment restrictions, not established application regressions. Builds/lint were not rerun here; do not present historical results as current checks.

## 8. Recommended execution plan

1. Reconcile these findings and retain the approved scope. Check the download commit's deployment and perform only relevant success/error live checks before calling its release verification done.
2. Implement drag/drop through small guided steps: extract a shared file-upload helper, wire drop events, preserve file-picker access, then verify accepted/rejected files and refresh/error behavior. Zack writes and explains the code; Codex reviews and helps debug.
3. Choose a small API behavior list from actual gaps; Zack writes one meaningful test at a time and explains its setup/assertions. Reuse existing patterns.
4. Add a minimal Playwright suite for auth and application CRUD with isolated test data. Keep the runner and setup understandable.
5. Run relevant lint/build/fast checks and guarded DB checks only against the dedicated test database when justified; record tested revisions and perform a bounded deployed walkthrough. Update readiness evidence before closing Portfolio Version 1.0.

Minimum approved portfolio release includes all four required follow-ups and release evidence, with the already implemented core app. Domains, email-domain authentication and the excluded backlog can safely wait. Drag/drop offers shared-function/event-handling practice; API tests teach request boundaries and isolation; Playwright provides portfolio-visible confidence in complete workflows.

## 9. Proposed Craft record mappings

Reuse existing shared collections; create no schemas. Projects `54f4ceb8-b020-d39e-ff47-62972ca32d84`, Milestones `fec3f96d-15ab-9dea-a571-130b53d386a0`, Tasks `e2ef9a46-5517-0abf-3c1c-f5fd1d0e62be`.

Retain Job Tracker project `55b882b3-6852-0429-58ef-48b384565d75` as active/high/development; its source document should hold architecture, historical phases and links to repository evidence. Retain Portfolio `f6e15e89-a490-442b-017c-3ec453230656` in-progress/high and Phase 7 `b2d84e70-e2cd-b237-affb-6575f130c3eb` completed/high. Retain Authentication `2b5adf15-7a66-66ae-3fa8-04c055e57464`, pending status reconciliation described above.

Retain all seven Job Tracker task records: HttpOnly Cookies `58898023-8175-a3fa-5a83-c245af7ebffb`; downloads `38e838af-2dee-7d82-cfa2-e80c2e36feca`; drops `d8bd2a57-9a1a-059e-9736-49dbee7a69b2`; API `98e02fbb-26ea-e281-b675-5e2c8bcc5830`; Playwright `350c35b8-fbd3-1ccb-ae69-006c8e6e2061`; domain `62551581-e866-7f5a-ff65-8b3a67429ce0`; email domain `4b43eea7-c521-d789-5808-edf75b73343d`. Existing Required/Optional and sequence 1–4 already match scope. No new actionable task record is necessary for current release.

Update existing canonical documents with acceptance criteria, implementation notes, remaining work and dated verification. Collection records keep status, priority, scope, sequence, relations, dates and source_note only. Preserve existing created dates; do not derive new completion dates from Git timestamps. Put the full historical/excluded inventory in the existing project source document or a linked archive document only after approval; do not flood Tasks with duplicate inactive records. No existing record is clearly a deletion/archive candidate. Unrelated IT Career Preparation records stay untouched.

Craft milestone/task source documents contain stale prose despite current Collection metadata. A failed source-note document-ID read also means links should be resolved/verified before later editing; use the returned canonical content block IDs. Do not replace or duplicate documents to work around link resolution.

## 10. Decisions for review

No scope expansion is needed. Review the inventory and the proposed Craft reconciliation before any external write. Confirm the Authentication milestone should represent historical Phase 2 rather than a new security project. Decide whether excluded tasks remain solely in historical source notes or eventually get individual Collection records (recommend notes). Confirm a small API behavior list and Playwright environment/data approach when starting those tasks. Current deployment of 3897af9b is unknown; supply or inspect provider evidence during release verification.

This audit did not save anything to Notion, Craft or the spreadsheet, consistent with the explicit read-only restriction.
