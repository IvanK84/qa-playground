# Scenario Writer Skill Evaluation Scenarios

Scenario writer is evaluated by these cases:

1. a clean file: scenarios are generated
2. a missing id-prefix: execution stops, missing prefix is reported
3. a prefix that belongs to another file: execution stops, the conflict is reported
4. a vague AC: this is reported, scenarios are generated for clean cases
5. a retired AC: the AC is skipped, scenarios are generated for clean cases
6. a reviewed file with one new AC: scenario is generated only for that AC

## Procedure

Run each case in a fresh conversation, on a branch, against a known version of the skill.

1. Create a branch (`git switch -c eval/<skill>-<date>`) and note the commit of the skill under test: `git rev-parse --short HEAD`.
2. Put the case input in place (copy the file from `evals/<skill>/` to `scenarios/` or `requirements/`, and add its registry row with the status the case needs).
3. Start a new conversation with `/clear`.
4. Invoke the skill explicitly (`/scenario-writer` or `/test-writer`) with a normal prompt, not an instruction that points at `evals/`.
5. Compare the outcome with the _Expected_ column and record it as Pass, Fail or Fixed.
6. Reset: `git restore .`, delete any generated files, and switch back.

Any failure leads to a change in the skill, followed by a re-run of that case and a note in the _Notes_ column.

Skill versions under test: `scenario-writer` at `<commit>`.

| #   | Input                                       | Expected                                                                                                                                                                        | Result | Notes |
| --- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----- |
| 1   | A clean requirement file                    | Scenarios generated: unique IDs, dot notation only where an AC needs more than one scenario, `@proposed` on unconfirmed ones, AC → scenarios table, registry row with `drafted` | Pass   |       |
| 2   | No `id-prefix:` line                        | Stops and reports the missing prefix, writes nothing                                                                                                                            | Pass   |       |
| 3   | A prefix already registered to another file | Stops and reports the conflict                                                                                                                                                  | Pass   |       |
| 4   | One vague AC                                | Reports it with numbered questions, writes scenarios for the clear ACs                                                                                                          | Pass   |       |
| 5   | A retired AC                                | The AC is skipped, the others get scenarios                                                                                                                                     | Pass   |       |
| 6   | Reviewed file plus one new AC               | Adds scenarios only for the new AC, reviewed ones untouched                                                                                                                     | Pass   |       |
