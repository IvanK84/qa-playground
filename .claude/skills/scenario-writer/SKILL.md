---
name: scenario-writer
description: Takes requirements in form of ACs and transforms them in Given-When-Then format. Use when you are asked to create, write, update or review test scenarios for a requirement file.
---

## Steps

1. Read and evaluate the requirements file against rules.
2. ACs are in .md files in [requirements](requirements/) folder.
3. For a file whose status is drafted or reviewed, only add scenarios for ACs that have none, and list them first. The file status can be found in a table in [scenario-registry.md](requirements/scenario-registry.md). Do not add status inside the file.
4. For the same prefix in different file report the conflict and stop execution.
5. For the new prefix in a new file create the scenarios in a new file.
6. Create scenario into the scenarios/ folder. Make a new .md file for every requirements file you will work on.
7. Add id-prefixes to [scenario-registry.md](requirements/scenario-registry.md).

## Rules

- One behaviour per scenario.
- Use concrete example data.
- Use the AC’s own wording, with no selectors, URLs or implementation details.
- Skip retired ACs.
- End the file with an AC → scenarios table, and report any active AC that has no scenario.
- Negative and boundary scenarios you propose must still carry the ID of the AC they relate to. Mark them as @proposed until user confirms. When the user confirms a @proposed scenario, remove the @proposed tag.
- Every scenario ID in a file is unique. Two scenarios never share an ID.
- Do not write Playwright tests.
- Every active AC gets exactly one primary scenario. Its ID and tag are the AC ID, copied unchanged (FLT-2). Never renumber or invent AC IDs.
- The primary scenario of an AC uses the AC ID. Additional scenarios use FLT-n.1, FLT-n.2 ... If an AC has only one scenario, there is no dot notation.
- Use dot notation (FLT-2.1, FLT-2.2, ...) if and only if the same AC needs more than one scenario to be covered, because there is a different outcome path, a boundary or a negative case. The first extra scenario is .1, and the AC ID before the dot never changes.
- Do not use dot notation for the same behaviour with different data. Put the data variations in the same scenario.
- A proposed negative or boundary scenario follows the same rule, plus the @proposed tag.
- id-prefix should appear in requirements file on any line. If they are not there, stop and ask. Do not invent one.
- Report ambiguous acceptance criteria, for example the ones containing vague words (“quickly”, “appropriate”), no stated expected result, a missing precondition, or two possible readings. For these, provide a numbered list of questions, then wait for the answers.
- Scenario states reside in requirements/scenario-registry.md, in a table with Scenario Status column and they can have values:
  - `new` - generate the scenarios and mark them as drafted,
  - `drafted` - the AI written scenarios waiting to be reviewed by a human, do not regenerate these
  - `reviewed` - scenarios already reviewed by a human, do not regenerate these
- `regenerate <prefix> from scratch` is the only way to replace a reviewed file

## Output template

### AC with a single scenario:

## FLT-2 · Active filter hides completed todos

Tags: @FLT-2
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I select the "Active" filter
THEN only "Buy bread" is shown

### AC that needs additional scenarios:

## FLT-4 · Counter shows the number of active todos

Tags: @FLT-4
GIVEN a list with two active todos and one completed todo
THEN the counter shows "2 items left"

## FLT-4.1 · Counter uses the singular for one active todo

Tags: @FLT-4.1 @proposed
GIVEN a list with one active todo
THEN the counter shows "1 item left"

## FLT-4.2 · Counter after all todos are completed

Tags: @FLT-4.2 @proposed
GIVEN a list where every todo is completed
THEN the counter shows "0 items left"
