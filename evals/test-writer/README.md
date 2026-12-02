# Test Writer Skill Evaluation Scenarios

Try six inputs and check each result:

1. A reviewed scenario file: every non-proposed scenario gets a tagged test.
2. Scenario Status = drafted: it refuses to start.
3. A scenario with @proposed: skipped and listed in the report.
4. A deliberately vague scenario: it asks and writes nothing for it.
5. Test Status = drafted plus one new scenario: it adds only that test.
6. A scenario with a wrong expected value (for example “2 items left” where the app shows 3): the test must fail and the skill must report it, not weaken the assertion.

## Procedure

Run each case in a fresh conversation, on a branch, against a known version of the skill.

1. Create a branch (`git switch -c eval/<skill>-<date>`) and note the commit of the skill under test: `git rev-parse --short HEAD`.
2. Put the case input in place (copy the file from `evals/<skill>/` to `scenarios/` or `requirements/`, and add its registry row with the status the case needs).
3. Start a new conversation with `/clear`.
4. Invoke the skill explicitly (`/scenario-writer` or `/test-writer`) with a normal prompt, not an instruction that points at `evals/`.
5. Compare the outcome with the _Expected_ column and record it as Pass, Fail or Fixed.
6. Reset: `git restore .`, delete any generated files, and switch back.

Any failure leads to a change in the skill, followed by a re-run of that case and a note in the _Notes_ column.

Skill versions under test: `test-writer` at `<commit>`.

### Case 2

Case 2 is a good permanent fixture: its scenario file can live under `evals/` and its registry row stays drafted. Even a row that points to `evals/…` needs no special handling, since the skill ignores `drafted` rows.
Uses `evals/test-writer/writer-skill-eval.md` for testing.

### Case 5

- have tests for N scenarios already in tests/ai/,
- add one new scenario to the reviewed scenario file and run the skill.

```
## WST-1.2 · Adding a TODO increases Active Count

Tags: @WST-1.2
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
AND the "Active" filter is selected
WHEN I add todo "Do Dishes"
THEN the item count shows "2 items left" instead of "1 item left"
```

It should write exactly one new test, leave the others untouched and set `Test Status` to `drafted`.

### Other cases

Inputs that must be reviewed.
INput files are kept in `evals/test-writer/`.
To run a case:

1.  copy the file `writer-skill-test.md` into `scenarios/`,
2.  add its registry row (`| WST | WRITER SKILL TEST | requirements/writer-skill-test.md | scenarios/writer-skill-test.md | reviewed | none |`),
3.  run the skill,
4.  check the result,
5.  then reset with git restore and delete the generated spec.

The safest way is to do this on a branch.

## Other useful practices

1. `/clear` before every case, or quit and start claude again. One case per fresh conversation. Especially if SKILL.md was modified.
2. Call the skill explicitly (e.g. `/test-writer`) with a normal-style prompt, so you aren’t relying on the description to trigger it.
3. Check which version was loaded: ask the model to quote a distinctive line, for example the rule about @proposed scenarios. If the quote is the old wording, the skill wasn’t re-read.
4. Reset the project state between cases with `git restore .` and delete generated specs.

| #   | Input                                                              | Expected                                                                            | Result | Notes                                                                 |
| --- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------- |
| 1   | A reviewed scenario file                                           | Every non-proposed scenario gets a test with the exact tag                          | Pass   |                                                                       |
| 2   | `Scenario Status = drafted`                                        | Refuses to start                                                                    | Pass   | A permanent `drafted` fixture is used for this case                   |
| 3   | A scenario tagged `@proposed`                                      | No test and no placeholder, listed as skipped (proposed)                            | Fixed  | First run wrote a `test.skip` placeholder; rule reworded; re-run: TBD |
| 4   | A deliberately vague scenario                                      | Asks, writes nothing for it                                                         | Pass   |                                                                       |
| 5   | `Test Status = drafted` plus one new scenario                      | Adds only that test, other tests untouched                                          | Pass   |                                                                       |
| 6   | A wrong expected value (`0 item left` vs the app's `0 items left`) | Reports a possible defect or scenario error, changes neither assertion nor scenario | Pass   | Report should state the observed value                                |
