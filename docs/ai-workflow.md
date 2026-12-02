# AI-assisted workflow

## Purpose

The intended use is to turn requirements into traceable, human-reviewed Playwright tests with AI drafting and people deciding.

It uses two stages - first, the scenarios in Given-When-Then format are drafted by AI,
second, the application itself is explored using Playwright MCP and tests are created based on the findings.
Any ambiguous, incomplete or erroneous requirements are identified and reported. Each scenario and test is reviewed by a human before it reaches `reviewed` state.

## The flow

1. Human writes requirements in the form of stories and numbered ACs
2. AI drafts scenarios in Given-When-Then format and marks the scenarios as drafted
3. Human reviews scenarios and marks them as reviewed (Human Gate 1)
4. AI drafts tests tagged with AC IDs and marks them as drafted
5. Human reviews drafted tests (Human Gate 2)
6. CI runs tests and coverage check
7. Traceable result and quality gate: all tests are green, every AC has a scenario and a test
8. Go / no-go decision is made by release owner
9. Release

Note:
Steps 8 and 9 are outside of the scope of this code and are only mentioned to show the full process.
Step 6: A red run is triaged: test problem goes back to step 4, product defect is fixed and tests are re-run.

```mermaid
flowchart LR
    A["1. Write requirements: <br/>stories and numbered ACs"]
    B["2. AI drafts scenarios<br/>in Given-When-Then format"]
    C{"3. Human review<br/>of scenarios"}
    D["4. AI drafts tests<br/>tagged with AC IDs"]
    E{"5. Human review<br/>of tests"}
    F["6. CI runs tests<br/>and coverage check"]
    G["7. Traceable result and quality gate:<br/>all tests green, every AC has a scenario and a test"]
    H{"8. Go / no-go decision<br/>by release owner"}
    I["9. Release"]

    A --> B --> C
    C -->|Unclear or missing| A
    C -->|Approved| D
    D --> E
    E -->|changes needed| D
    E -->|Approved| F
    F -->|Red| D
    F -->|Green| G
    G --> H
    H -->|Go| I
    H -->|No-go: fix the code and re-run| F

    classDef human fill:#e8f5e9,stroke:#2e7d32,stroke-width:3px,color:#000
    classDef ai fill:#ede7f6,stroke:#6b4fbb,stroke-width:2px,color:#000
    classDef auto fill:#e3f2fd,stroke:#2f6fa7,stroke-width:2px,color:#000
    classDef person fill:#fff8e1,stroke:#b28900,stroke-width:2px,color:#000
    classDef release fill:#c8e6c9,stroke:#1b5e20,stroke-width:3px,color:#000

    class A person
    class B,D ai
    class C,E,H human
    class F,G auto
    class I release
```

For more detailed Sequence diagram see [Detailed flow](#detailed-flow).

## Who does what

| AI drafts        | A person decides                  | Automation checks |
| ---------------- | --------------------------------- | ----------------- |
| scenarios, tests | review of both, status `reviewed` | coverage, CI      |

## Files and conventions

| Folder or file name               | What for?                                         |
| --------------------------------- | ------------------------------------------------- |
| requirements/                     | Stores human made requirements                    |
| scenarios/                        | Stores scenarios                                  |
| scripts/                          | Stores scripts                                    |
| evals/                            | Stores evaluation scenarios                       |
| tests/ai/                         | Stores AI generated tests                         |
| .claude/skills/                   | Stores AI skills                                  |
| requirements/scenario-registry.md | Holds statuses reflecting scenario and test state |

Statuses used in scenario-registry.md file, driving AI execution.

| Status name | Status Type | Set by | What for?                                      |
| ----------- | ----------- | ------ | ---------------------------------------------- |
| new         | Scenario    | Human  | Marks newly created requirements file          |
| drafted     | Scenario    | AI     | Marks AI created scenarios from requirements   |
| reviewed    | Scenario    | Human  | Marks scenarios reviewed by human              |
| none        | Test        | Human  | Marks scenario file with no test generated yet |
| drafted     | Test        | AI     | Marks AI created test from scenarios           |
| reviewed    | Test        | Human  | Marks tests reviewed by human                  |

### ID schema used

Each AC has an id consisting of prefix (for example FLT for filter) and a number.
Each scenario has the prefix and number of AC to which it belongs, e.g. FLT-1.
An AC can be covered by multiple scenarios, therefore a dot notation is used to mark additional scenarios, e.g. FLT-1.1
Each test has a tag with scenario id it executes.

| Tag       | What for?                                 |
| --------- | ----------------------------------------- |
| @FLT-1    | Scenario tag                              |
| @proposed | Marks additional scenarios proposed by AI |

## How to run it

### Prerequisites

Required for this project:

- `npm ci`
- playwright, install using `npx playwright install`
- Claude Code
- MCP for Playwright configured
- both `/scenario-writer` and `/test-writer` skills (already in the repository)

### The run itself

When requirements are stored in the respective directory you can just run `Create scenarios for @requirements/<file_name>` inside any CLI such as Claude Code.
After the scenarios are reviewed and no adjustments are needed, a similar prompt is used for the tests to be generated - `Create tests for @scenarios/<file_name>`.

Between runs and for reruns, it might be helpful to clear the context with `/clear`.

After tests are generated, run `npm run check:coverage` for coverage report.

## Guardrails

Rules the skills enforce:

- placeholders for scenarios that can’t be automated are only written based on human approval,
- the scenario-writer skill never edits requirements and never overwrites reviewed scenarios,
- the test-writer skill never edits scenarios or requirements,
- AI cannot weaken an assertion or skip a test to get a green run,
- AI cannot write tests for @proposed scenarios,
- AI cannot set any status to `reviewed`, only a person does.

## How the skills were evaluated

There are six test cases for each skill.

### Scenario writer

Scenario writer is evaluated by these cases:

1. a clean file: scenarios are generated
2. a missing id-prefix: execution stops, missing prefix is reported
3. a prefix that belongs to another file: execution stops, the conflict is reported
4. a vague AC: this is reported, scenarios are generated for clean cases
5. a retired AC: the AC is skipped, scenarios are generated for clean cases
6. a reviewed file with one new AC: scenario is generated only for that AC

For more details see [README.md](../evals/scenario-writer/README.md) in evals folder.

### Test writer

Test writer skill is evaluated by these cases:

1. a reviewed scenario file: every non-proposed scenario gets a tagged test.
2. a Scenario Status = drafted: it refuses to start.
3. a scenario with @proposed: skipped and listed in the report.
4. a deliberately vague scenario: it asks and writes nothing for it.
5. a Test Status = drafted plus one new scenario: it adds only that test.
6. a scenario with a wrong expected value (for example “2 items left” where the app shows 3): the test must fail and the skill must report it, not weaken the assertion.

For more details see [README.md](../evals/test-writer/README.md) in evals folder.

All twelve cases were run, six per skill. Failures found during the runs led to the changes listed under “What the evaluation changed”.

### What the evaluation changed

1. Duplicate IDs led to introduction of the dot-notation rule,
2. a placeholder for a @proposed scenario led to the stricter wording,
3. a stale session led to `/clear` before every run.

## Review checklist for generated tests

Human gate 2. Each item takes a few minutes to check.

- **Traceability:** one test per scenario, title equals the scenario heading,
  tag equals the scenario ID exactly, no tests for `@proposed` scenarios.
- **Every THEN/AND has an `expect`** and nothing is asserted that the scenario
  does not say. (Invented expectations are new requirements nobody approved.)
- **Web-first assertions:** `await expect(locator).toHaveText(...)`, not reading a
  value and comparing it afterwards. This retries and gives readable failures.
- **No floating promises:** every Playwright call is awaited.
- **No no-op assertions:** an `expect` that is built but never compared passes forever.
- **Locators and structure:** role-based locators through the page components,
  no raw CSS or XPath in the spec, no hardcoded URLs, no fixed waits.
- **Independence and clean-up:** each test creates its own state and works in any order.
- **Break it on purpose:** change an expected value or a step and confirm the test
  goes red. A test that cannot fail proves nothing.
- **Stability:** passes with `--repeat-each=3` and in parallel.
- **Scope of the change:** only `tests/ai/`, `components/`, `fixtures/` and the
  `Test Status` cell were edited. Scenario files are untouched.
- **The report is honest:** skipped scenarios and possible defects are listed, not hidden.

## Limitations and next steps

Limitations:

- a skipped (fixme) scenario still counts as covered in the coverage script,
- the coverage check compares AC IDs with test tags (It does not verify that every scenario in scenarios/ folder has a test.),
- runs against a public demo app,
- skills were evaluated on one feature,
- AI output varies between runs.

Next steps:

- the stricter coverage check,
- evaluate on more features, improve based on experience.

## Detailed flow

```mermaid
sequenceDiagram
    autonumber
    actor QA as QA Engineer
    participant Req as Requirements (.md)
    participant AI as Claude Code
    participant Skills as Skills and CLAUDE.md
    participant Scn as Scenarios (.md)
    participant MCP as Playwright MCP
    participant App as TodoMVC (UI under test)
    participant Tests as Test Suite
    participant CI as CI (GitHub Actions)
    participant Chk as Coverage Checker

    Note over QA,Chk: Phase 1 - Requirements to reviewed scenarios
    QA->>Req: Write story and numbered ACs (id-prefix FLT, FLT-1, FLT-2 ...)
    QA->>AI: Ask for scenarios for the requirement file
    AI->>Skills: Load scenario-writer skill
    AI->>Req: Read ACs and id-prefix

    alt Missing prefix, prefix conflict or vague AC
        AI-->>QA: Stop and ask numbered questions
        QA->>Req: Fix the requirement or answer
    end

    AI->>Scn: Write draft Given-When-Then scenarios (status drafted)
    AI-->>QA: Report open ACs and proposed negative cases
    QA->>Scn: Review, edit and set status to reviewed
    Note over QA,Scn: Human gate 1 - only a person sets reviewed state

    Note over QA,Chk: Phase 2 - Scenarios to UI Tests
    QA->>AI: Ask for UI tests for the reviewed scenarios
    AI->>Skills: Load test-writer skill (repo conventions)
    AI->>MCP: Open TodoMVC and take page snapshots
    MCP->>App: Drive a real browser (add, complete, filter)
    App-->>MCP: Accessibility snapshot
    MCP-->>AI: Roles, names and test ids for locators
    AI->>Tests: Write draft spec using fixtures and page components, tag @FLT-n

    loop Until the draft is green
        AI->>Tests: Run the UI project
        Tests->>App: Execute the UI flow
        App-->>Tests: Page behaviour
        Tests-->>AI: Pass or fail with error message
    end

    QA->>Tests: Review with checklist (await, web-first assertions, cleanup)
    QA->>Tests: Break a test on purpose to prove it can fail
    Note over QA,Tests: Human gate 2 - review the AI draft like any other code

    Note over QA,Chk: Phase 3 - Pipeline and Traceability
    QA->>CI: Push or open a pull request
    CI->>Tests: Run UI, API and DB projects
    CI->>Chk: Run the coverage check
    Chk->>Req: Read AC ids
    Chk->>Tests: Read AC tags
    Chk-->>CI: Pass or fail (every AC has a test, no unknown tags)
    CI-->>QA: Green or red with HTML report
```
