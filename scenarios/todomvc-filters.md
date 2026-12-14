# Scenarios: Filters the todo list

Requirement file: requirements/todomvc-filters.md
Prefix: FLT

## FLT-1 · All filter shows every todo and is the default view

Tags: @FLT-1
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I open the todo list
THEN the "All" filter is selected and highlighted
AND both "Buy bread" and "Call Cal" are shown

## FLT-1.1 · Returning to All after another filter

Tags: @FLT-1.1
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
AND the "Active" filter is selected
WHEN I select the "All" filter
THEN both "Buy bread" and "Call Cal" are shown

## FLT-2 · Active filter shows only active todos

Tags: @FLT-2
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I select the "Active" filter
THEN only "Buy bread" is shown

## FLT-2.1 · Active filter when every todo is completed

Tags: @FLT-2.1
GIVEN a list where "Buy bread" and "Call Cal" are both completed
WHEN I select the "Active" filter
THEN no todos are shown

## FLT-3 · Completed filter shows only completed todos

Tags: @FLT-3
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
WHEN I select the "Completed" filter
THEN only "Call Cal" is shown

## FLT-3.1 · Completed filter when no todo is completed

Tags: @FLT-3.1
GIVEN a list where "Buy bread" and "Call Cal" are both active
WHEN I select the "Completed" filter
THEN no todos are shown

## FLT-4 · Counter shows the number of active todos whatever filter is selected

Tags: @FLT-4
GIVEN a list with two active todos and one completed todo
WHEN I select each filter in turn: "All", "Active" and "Completed"
THEN the counter shows "2 items left" for every filter

## FLT-4.1 · Counter uses the singular for one active todo

Tags: @FLT-4.1
GIVEN a list with one active todo "Buy bread" and one completed todo "Call Cal"
THEN the counter shows "1 item left"

## FLT-4.2 · Counter after all todos are completed

Tags: @FLT-4.2
GIVEN a list where every todo is completed
WHEN I select the "Completed" filter
THEN the counter shows "0 items left"

## FLT-5 · Completing a todo updates the visible list immediately

Tags: @FLT-5
GIVEN a list with the todos "Buy bread" and "Call Cal", both active
AND the "Active" filter is selected
WHEN I complete "Buy bread"
THEN only "Call Cal" is shown

## FLT-5.1 · Deleting a todo updates the visible list immediately

Tags: @FLT-5.1
GIVEN a list with the todos "Buy bread" and "Call Cal", both active
AND the "Active" filter is selected
WHEN I delete "Buy bread"
THEN only "Call Cal" is shown

## FLT-5.2 · Un-completing a todo under the Completed filter

Tags: @FLT-5.2
GIVEN a list with the todos "Buy bread" (active) and "Call Cal" (completed)
AND the "Completed" filter is selected
WHEN I mark "Call Cal" as active again
THEN no todos are shown
AND "Buy bread" (active) was never shown under this filter

## FLT-6 · The selected filter is highlighted

Tags: @FLT-6
GIVEN a list with at least one todo
WHEN I select the "Completed" filter
THEN the "Completed" filter is highlighted
AND the "All" and "Active" filters are not highlighted

## FLT-7 · Filters are not shown when there are no todos

Tags: @FLT-7
GIVEN an empty todo list
THEN the filters are not shown

## FLT-7.1 · Filters disappear after the last todo is deleted

Tags: @FLT-7.1
GIVEN a list with the single todo "Buy bread"
WHEN I delete "Buy bread"
THEN the filters are not shown

## AC → scenarios

| AC    | Scenarios               | Notes |
| ----- | ----------------------- | ----- |
| FLT-1 | FLT-1, FLT-1.1          |       |
| FLT-2 | FLT-2, FLT-2.1          |       |
| FLT-3 | FLT-3, FLT-3.1          |       |
| FLT-4 | FLT-4, FLT-4.1, FLT-4.2 |       |
| FLT-5 | FLT-5, FLT-5.1, FLT-5.2 |       |
| FLT-6 | FLT-6                   |       |
| FLT-7 | FLT-7, FLT-7.1          |       |

Active ACs without a scenario: none.
