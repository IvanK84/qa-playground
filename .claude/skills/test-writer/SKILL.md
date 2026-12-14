---
name: test-writer
description: Takes scenarios in Given-When-Then format and writes Playwright tests in TypeScript based on them. Use when you are asked to create, write or update automated tests.
---

# Steps

1. Find files from [scenarios/](scenarios/) marked as `reviewed` in the Scenario Status column.
2. Before writing, list the tags already used in tests/ai/. Write tests only for scenario IDs that have none. Replace existing tests only on an explicit command - `rewrite tests for <prefix>`.
3. Take scenarios one by one and write a test for each.
4. Inspect components so you know what can be reused.
5. Explore the scenario via MCP.
6. Write the test.
7. Run the test and report any failures. Use `npx playwright test tests/ai/<file> --project=chromium --repeat-each=3` to catch any flakiness.
8. Update the registry.
9. Report what has been done, state the actual values seen on the page, not an assumption:
   - the tags written,
   - the scenario IDs skipped and why,
   - anything changed outside `tests/ai/`,
   - the test results,
   - the output of `npm run check:coverage`,
   - and the closing line “Ready for human review”.

# Rules

- Scenario .md files are located [scenarios/](scenarios/) folder. These files are meant only for reading.
- Write only tests for scenarios in files that are marked in [requirements/scenario-registry.md](requirements/scenario-registry.md) as `reviewed` in the column called `Scenario Status`.
- Write nothing for `@proposed` scenarios (no test, no placeholder) and list them as skipped (proposed) in the report.
- Test title is the scenario heading from the scenario file.
- Tags for the scenario are defined in `Tags:` attribute of the scenario.
- Every `THEN` and following `ANDs` maps to at least one expect.
- Use the existing fixtures and page components, role-based locators, web-first assertions, no hardcoded URLs and no waits. Put the tests in [tests/ai/](tests/ai/). If a component method is missing, add it there and don’t inline raw locators in the spec.
- Use the Playwright MCP to explore the page. Locators have to come from the accessibility tree and not from guesses.
- Run only the new tests using Playwright, report failed ones.
- Stop and ask when a scenario can’t be tested as written and tell me which scenario IDs have no test yet.
- When a test is written, mark it as `drafted` in `Test Status` column inside [requirements/scenario-registry.md](requirements/scenario-registry.md).
- `Test Status` column can have these states with these meaning:
  - `none` - no test written yet
  - `drafted` - test was written and needs human review.
  - `reviewed` - test has been reviewed and approved by a human.
- Only human can change the Test Status to `reviewed`.
- Test Status does not block adding tests for new scenario IDs. Adding any test sets it back to drafted, even if it was reviewed.
- If a failure suggests the app contradicts the scenario, report it as “possible defect or scenario error” with the scenario ID, the expected and the actual result. Never change assertions or scenario files to make a test pass.
- You can only edit files in `tests/ai/`, `components/`, `fixtures/` and the status in `Test Status` cell.
- If MCP is not available, stop and report.
- Never use `test.fixme()`, `test.skip()` or a weaker assertion to make a failing run pass.
- A scenario that can't be automated as written: stop and ask first (see the rule above). Only if the user says to skip it, or no one can answer, write this placeholder and list the ID in the report:

  ```ts
  // SKIPPED: <reason>. Scenario <ID> in scenarios/<file>.md
  test.fixme(
    "<scenario heading>",
    { tag: ["<tags from the scenario>"] },
    async () => {},
  );
  ```

- Never write a placeholder for a `@proposed` scenario.
