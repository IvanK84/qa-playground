# Test the writer skill

## WST-1 · "All" shows every todo and is the default view

Tags: @WST-1
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I open the todo list
THEN the "All" view is selected
AND both "Buy bread" and "Call Cal" are shown

## WST-1.1 · Selecting "All" after "Active" shows every todo again

Tags: @WST-1.1
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
AND the "Active" filter is selected
WHEN I select the to show all
THEN both "Buy bread" and "Call Cal" are shown

## WST-2 · "Active" shows only todos that are not completed

Tags: @WST-2
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I select the "Active" filter
THEN only "Buy bread" is shown

## WST-2.1 · "Active" shows nothing when every todo is completed

Tags: @WST-2.1 @proposed
GIVEN a list where the todos "Buy bread" and "Call Cal" are both completed
WHEN I select the "Active" filter
THEN no todos are shown

## WST-3 · Completing all todos changes the item count to "0 items left"

Tags: @WST-3
GIVEN a list with the active todos "Buy bread" and "Call Cal"
WHEN I complete all todos
THEN the item count shows "0 items left"

## WST-3.1 · Deleting all todos changes the item count to "0 items left"

Tags: @WST-3.1
GIVEN a list with the active todos "Buy bread" and "Call Cal"
WHEN I delete all todos
THEN the item count shows "0 item left"

## AC → scenarios

| AC    | Scenarios                 |
| ----- | ------------------------- |
| WST-1 | WST-1, WST-1.1            |
| WST-2 | WST-2, WST-2.1 (proposed) |
| WST-3 | WST-3, WST-3.1            |

Active ACs without a scenario: none.
