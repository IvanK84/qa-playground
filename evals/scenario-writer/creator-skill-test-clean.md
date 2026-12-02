# Test the writer skill

As a user, I ask LLM to write tests from the scenarios

id-prefix: WST

## Acceptance criteria

- WST-1: "All" shows every todo, completed and active. It is the default view.
- WST-2: "Active" shows only todos that are not completed.
- WST-3: Completing or deleting all todos changes the item count to "0 items left"
