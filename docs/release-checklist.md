# Release checklist and known limitations

## Portfolio Version 1.0 — release verification

Release revision: `3ebdf47f021b51b1c69bd22ef56c4100a0b4bb4d`.

All four required development tasks are complete within the approved junior full-stack scope: friendly résumé-download errors, drag-and-drop résumé uploads, targeted API tests, and the small Playwright suite. Phase 7 remains complete. Custom-domain and owned email-domain setup remain optional.

- Assistant-run checks after the approved formatting cleanup passed: frontend/backend lint and builds, frontend/backend TypeScript checks, 57 frontend tests, 79 backend fast tests, all 3 Chromium Playwright tests, and Git whitespace checks. The applied cleanup exactly matched its approved preview.
- The owner reported the separate guarded database suite passed against `job_tracker_test`. Its terminal output and test count were not independently retrieved for this final run.
- The owner confirmed both Vercel and Railway use release commit `3ebdf47f` and confirmed completion of the requested bounded live walkthrough. Deployment dashboards, deployed revision IDs and live behavior were not independently inspected by the assistant.
- The requested walkthrough covered login/logout, application create/edit/delete, résumé drag-and-drop, successful résumé downloads and friendly download errors. The owner's confirmation applies to that bounded walkthrough; it does not establish every item in the reusable checklist below.
- Portfolio Version 1.0 is complete based on these automated results and owner confirmations. The existing PDF chunk-size warning remains accepted. Additional browsers/devices, broader testing and optional infrastructure are outside this release's agreed scope.

Earlier task records below preserve what was known at their own verification checkpoints. Their uncommitted/deployment-pending statements are historical; this release record contains the subsequent completion evidence. The unchecked checklist sections remain reusable templates, not a claim of unfinished required development.

## Small Playwright suite — local verification

- Three Chromium tests passed across two files: login-form visibility, login/logout, and one complete application create/edit/delete workflow. Assertions check the created title, edited title, delete confirmation dialog, and absence of the deleted heading. Disposable accounts are registered with unique emails and deleted through API cleanup in `finally`.
- Dedicated frontend/backend servers use ports 5174/5002. The backend startup guard loads `.env.test.local` and requires a local `job_tracker_test` URL and `NODE_ENV=test`. Database health connectivity was checked. The owner applied committed test migrations after a missing `defaultResumeId` column was found; the subsequent authentication and complete suite runs passed.
- Strict TypeScript checking passed for the Playwright configuration, tests, and account helper. Backend TypeScript and focused startup-script ESLint passed. `npm run test:e2e -- --list` discovers all three tests; README documents preparation, execution and debug commands.
- This verifies the bounded local browser suite, not production deployment or complete release readiness. Latest test/script/documentation changes remain uncommitted at this checkpoint. CI integration, additional browsers/devices and recovery from forcibly interrupted test cleanup were not verified.

## Targeted application API tests — local verification

- Added a bounded four-test route batch in `Backend/src/routes/api/applicationRoutes.test.ts`, using Supertest through the Express app and real authentication, trusted-origin and request-validation middleware, with Prisma mocked.
- Verified unauthenticated application requests return 401; inaccessible application lookup returns 404 and includes the signed-in user's ID; invalid status returns 400 before application lookup; and resetting an owned application from INTERVIEW to APPLIED returns 200, requests cleared milestone dates and records the expected STATUS_CHANGE activity.
- Assistant-run backend fast suite passed: 79 tests across 13 files. Focused test-file ESLint and backend TypeScript (`tsc --noEmit`) passed using Node 22.15.1. Supertest required permission to open temporary local servers outside the sandbox.
- The transaction mock executes the controller callback with mocked write methods. These checks do not establish actual database isolation, persistence or rollback. Guarded database tests, production deployment and live verification were not run for this batch. The latest test changes remain uncommitted at this checkpoint.

## Drag-and-drop résumé uploads — local verification

- The picker and drop handler share the upload function in `ResumeManager.tsx`. Both check PDF/DOC/DOCX filename extensions and a 5 × 1024 × 1024 byte size limit before uploading; backend validation remains authoritative.
- The upload button provides drag instructions and highlight styles, upload loading text, `aria-busy`, disabled controls, and a friendly failure toast. Existing upload API and list refresh are reused.
- Owner-reported local checks passed: PDF drop and refreshed list, rejected unsupported extension, rejected oversized allowed file, offline failure and friendly toast, keyboard file-picker upload, and accepted DOC/DOCX uploads.
- Assistant-run frontend TypeScript compilation, production bundling, and focused component ESLint passed using Node 22.15.1. Existing frontend suite: 57 tests passed across 9 files. No new automated drag-and-drop tests were added; the behavior-specific evidence above is manual.
- The existing PDF chunk-size warning remains. Backend/database suites, dedicated mobile/device checks, production deployment, and live verification were not performed for this change. Implementation remains uncommitted at this verification checkpoint.

Use this checklist before substantial deployments. Reset the boxes for each release and record the date and commit tested. Use disposable accounts and dummy files for manual checks.

## Automated checks

Run from the project root:

```sh
npm run check
npm --prefix Backend run build
npm --prefix Backend run test:db
```

- [ ] Frontend and backend lint pass.
- [ ] Frontend and backend builds pass.
- [ ] Frontend and backend fast tests pass.
- [ ] Database tests pass against the dedicated `job_tracker_test` database.
- [ ] Investigate failures, fix release-blocking defects, and rerun affected checks.

See the README for test-database setup. Never use production or development databases for the database suite.

## Deployment and manual verification

- [ ] Review environment settings and migration requirements; back up the database and uploaded files before changes that affect stored data. See [backup and restore](backup-and-restore.md).
- [ ] Confirm frontend and backend deployments succeed.
- [ ] Register, log out, log back in, and refresh while signed in.
- [ ] Create, edit, and delete an application; confirm saved changes persist.
- [ ] Upload a dummy resume, select it for an application, and delete it.
- [ ] Download an owned resume; confirm the original filename and readable contents.
- [ ] Open its download URL while logged out: expect `401`.
- [ ] Open that URL from another account: expect `404`.
- [ ] Confirm downloading does not change resume selection.
- [ ] Save profile and preference changes; refresh to confirm persistence.
- [ ] Request a password reset, receive the real email, and set a new password; confirm login with the new password works.
- [ ] Delete disposable accounts and test data.

## Phase 5 verification record — October 20, 2026

- Frontend/backend lint and builds passed; frontend tests: 54 passed; backend fast tests: 75 passed; database tests: 2 passed.
- Focused tests cover resume authentication, ownership-filtered listing/deletion/download, download filename, missing-file response, and password-reset email failure followed by a successful retry.
- Existing rate-limit and CORS tests passed; authentication-route limiter wiring was reviewed.
- The owner reported all core deployed workflows passing, including real password-reset email delivery and disposable-account deletion.
- The owner reported local downloads working, including original filename/readable contents, with logged-out access returning `401` and another account receiving `404`.
- Earlier backend fast-test runs had two unexpected failures that disappeared without code changes. Their cause remains unknown; they did not recur in the final full check.
- No known release-blocking defect was found in these checks. This record is scoped to the verification above, not a guarantee of exhaustive coverage.

Live download verification — October 20, 2026 (owner-reported):

- [x] Download feature is available on the live site; owned files download with the original filename and readable contents.
- [x] Logged-out download requests return `401`.
- [x] Another account's download requests return `404`.

Local source revision at the time of this report: `8f5baed8`. The deployed commit IDs were not independently inspected. The scoped Phase 5 verification is complete based on the automated results and owner-reported walkthroughs above. The unchecked sections at the top are reusable templates for future releases.

## Known limitations and deferred work

The Phase 3 and Phase 4 items below come from the owner's completed phase checklists. They remain optional unless their stated trigger applies; they are not requirements for finishing the current release.

### Phase 3 — File and data reliability

- [ ] Automate backups further if the basic procedure becomes difficult to maintain.
- [ ] Add more file-cleanup infrastructure only if a demonstrated problem requires it.
- [ ] Consider object storage if the app grows or needs multiple backend instances.

### Phase 4 — Deployment and maintenance

- [ ] Add structured production logging when troubleshooting needs justify it.
- [ ] Add external error monitoring when ongoing usage justifies it.
- [ ] Configure a custom domain if wanted.
- [ ] Complete email domain authentication when configuring an owned sending domain.

### Phase 5 — Testing and download follow-ups

- A small local Chromium Playwright suite covers authentication and application create/edit/delete. Other browser workflows remain manual; broader browser/device coverage and browser CI integration are outside this suite's scope.
- API coverage is focused on identified risks rather than every endpoint and error combination. Add tests when behavior changes or bugs appear.
- The frontend build reports a bundle-size warning. Optimization is deferred; the build succeeds.
- Resume downloads require a valid session and ownership. Public sharing links and inline previews are outside the current scope.
- The local résumé download button now shows friendly errors for expired sessions, missing files, and other failures. Direct visits to the API download URL still return API errors. Focused frontend regression tests pass; deployment verification remains pending. See the local verification record below.
- Uploads live on the backend filesystem/volume. Database backups alone do not preserve the files; follow the separate backup procedure.
- The authentication rate limiter uses in-memory state shared across the protected authentication endpoints per IP. State resets on restart and is not shared between backend instances; distributed rate limiting is deferred for the current single-instance setup.
- Email-provider behavior is mocked in automated tests. Real delivery depends on provider availability/configuration and is checked manually before release.

## Phase 7 verification record — December 6, 2026

The agreed Phase 7 scope is complete: practical accessibility fixes, responsive layout checks, performance improvements, app-wide sharing metadata, a friendly backend 404, and focused cleanup. Existing release templates and historical records above are preserved.

Release revision: `9364fda3f3f1f80723dbc9d788ace26dfb297898`. The owner confirmed successful Vercel and Railway deployment of this revision and the live walkthrough below. Deployment dashboards and commit IDs were not independently retrieved by the assistant.

### Delivered changes

- Native dialogs contain keyboard focus, close with Escape, and restore focus. Core form labels, accessible names, responsive button order, chart descriptions, focus indicators, and identified theme-contrast issues were reviewed and improved.
- Chrome layout checks at 390, 768, and 1440 CSS pixels found no document-wide horizontal overflow. The tablet dashboard's narrow recent-application column was fixed and rechecked.
- Routes and the PDF viewer load on demand. Main JavaScript decreased from approximately 1,624 KB to 446 KB; the PDF viewer is a separate approximately 631 KB chunk. Its size warning remains accepted. Background images were reviewed and retained at approximately 100 KB and 156 KB.
- App title, description, favicon, and a 1200 × 630 sharing image were added. The owner confirmed the deployed image loads; a LinkedIn Post Inspector screenshot showed the expected image and title.
- Unmatched backend requests receive a friendly JSON 404 response. Approved formatting cleanup and the Analytics wording correction were verified.

### Automated checks — owner-provided terminal results

- [x] Frontend and backend lint passed.
- [x] Frontend production build and backend Prisma generation/TypeScript build passed.
- [x] Frontend fast tests: 54 passed across 8 files.
- [x] Backend fast tests: 75 passed across 12 files.
- [x] Guarded PostgreSQL tests: 2 passed using the dedicated `job_tracker_test` configuration.

The database/email error messages in fast-test output came from intentional simulated-failure cases in passing tests.

### Final live walkthrough — owner-confirmed

- [x] Login succeeds and the session survives a refresh.
- [x] Dashboard, Applications, Analytics, and Profile open.
- [x] A PDF preview opens, closes, and reopens.
- [x] An unknown backend route returns the friendly 404; `/api/health` responds normally.

This walkthrough was deliberately limited to the agreed checks. Registration, application CRUD, profile editing, real reset-email delivery, uploads/downloads, and cross-account file access were not all repeated during this final pass; their earlier records remain historical.

### Deferred and optional follow-ups

- Exhaustive accessibility/screen-reader auditing, additional contrast/hover cases, and populated application-velocity chart verification.
- Additional Safari and physical-device coverage.
- Individual page titles and profile-specific sharing metadata/images.
- Repeating the complete public-profile error-state and Copy/View/LinkedIn/X/email walkthroughs. Existing features were reviewed; the exact earlier verification of every case could not be reconstructed, and the owner requested avoiding repeated checks.
- Further PDF/image tuning, the minor LinkedIn description-length warning, and the existing optional backlog.

This record closes the bounded Phase 7 work. Reuse the checklist at the top for future releases, with new dates and revisions.

## Friendly résumé-download errors — local verification

The local implementation downloads through the API client, creates and cleans up a temporary object URL, and preserves the résumé filename. The button disables during the request and exposes loading feedback. HTTP 401 and 404 responses receive specific messages; other failures receive a friendly fallback. The download API function declares `Promise<Blob>` for callers; the shared client's JSON response typing remains permissive.

- Owner-reported local manual checks passed: successful download with readable contents and expected filename, network failure, duplicate-click prevention under throttling, expired-session 401, and a seeded résumé with a missing physical file returning 404. Error cases kept the page open and reset the button.
- Assistant-run TypeScript compilation and focused ESLint checks passed. Production bundling passed using installed Node 22.15.1; the shell's Node 21.6.1 could not run the current bundler. The existing PDF chunk-size warning remains.
- Résumé component/API imports and their application/profile callers resolve successfully. No remaining moved or deleted files were found in Git status during review.
- Focused frontend regression tests: 3 passed in `SingleResume.test.tsx`, covering expired-session 401, missing-résumé 404, and a network-error fallback with the button re-enabled after failure. TypeScript compilation and focused ESLint also passed with the new tests. No backend or database changes were made, and their suites were not rerun for this feature.
- These results apply to uncommitted local changes. Production deployment and live verification have not been established for this feature.
