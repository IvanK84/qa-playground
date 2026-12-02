# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Playwright + TypeScript QA playground showing three kinds of checks with a shared fixture-based design: UI tests (TodoMVC), API tests (Restful-booker), and DB/data-quality tests (API responses loaded into in-memory SQLite). There is no application code here — everything runs against live public services (`demo.playwright.dev/todomvc`, `restful-booker.herokuapp.com`), so network flakiness or upstream data can affect results.

## Commands

```bash
npm install && npx playwright install       # setup (CI uses: npx playwright install --with-deps chromium)
npm test                                    # all projects
npx playwright test --project=chromium      # UI only
npx playwright test --project=api           # API only
npx playwright test --project=db            # DB only
npx playwright test tests/api/booking.spec.ts            # single file
npx playwright test -g "Deletes a booking"               # single test by title
npx playwright test --grep "@smoke"                      # by tag (@smoke, @api, @db)
npx playwright show-report                               # HTML report
                                                         # no lint, build or type-check script; `typescript` is not a dependency
```

## Architecture

**Projects are routed by directory** in `playwright.config.ts`: `tests/api/**` → `api` project, `tests/db/**` → `db` project, everything else under `tests/` → `chromium`. The `api` and `db` projects override `baseURL` to Restful-booker; the default `baseURL` is TodoMVC. A new test file's location determines which project (and base URL) it runs in.

**Tests import `test`/`expect` from a fixture module, never directly from `@playwright/test`.** Pick the base matching the suite:
- `fixtures/testBase.ts` — UI: injects component objects (`headerComponent`, `mainComponent`, `footerComponent`) built from `components/`. Components wrap a `Page` and expose locators/actions; `components/shared/` is reused across pages, `components/todo/` is flow-specific.
- `fixtures/apiBase.ts` — API: `bookingClient` (wraps `APIRequestContext`, see `api/bookingClient.ts`), `authToken` (fetched per test via `POST auth`, passed to mutating calls as a `Cookie: token=...` header), `createBooking(overrides?)` factory, and `createdBooking` (one pre-made booking).
- `fixtures/dbBase.ts` — `bookingDB`: a fresh in-memory `better-sqlite3` DB per test (`db/bookingDb.ts`), closed on teardown.
- `fixtures/dbApiBase.ts` — `mergeTests(apiTest, dbTest)`; DB suites use this to create bookings via API, `GET` them back, `bookingDB.insert()` the response, then assert with SQL (`query`, `findInvalidDates`, `findNonPositivePrices`, `findDuplicates`).

**Test data cleanup:** every booking made through `createBooking`/`createdBooking` is tracked and deleted after the test (even on failure). Create bookings through these fixtures rather than calling `bookingClient.create` directly, or they will leak. `api/testData.ts#buildBooking` produces defaults (unique `lastname` via `Date.now()`) that tests override field-by-field.

**Restful-booker quirks** already encoded in tests: `DELETE` returns `201`, and the DB schema stores `depositpaid` as `0/1`.

## CI

`.github/workflows/playwright.yml` runs two parallel jobs on push/PR to `main`: `api-and-db` (`--project=api --project=db`, no browser install) and `ui` (`--project=chromium`). On CI the config sets `forbidOnly`, 2 retries, 2 workers, and traces on first retry.

## Conventions seen in the code

- UI tests use `test.step(...)` to structure scenarios and Playwright tags via `{ tag: "@..." }`.
- Locators prefer role/label/test-id queries (`getByRole`, `getByLabel`, `getByTestId`).
- `tsconfig.json` only `include`s `tests/**` and the config; other folders are type-checked through imports.
