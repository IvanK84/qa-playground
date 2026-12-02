import { test, expect } from "../../fixtures/testBase";

test.describe("Filters the todo list", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("");
  });

  test(
    "All filter shows every todo and is the default view",
    { tag: ["@FLT-1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await test.step("GIVEN a list with an active and a completed todo", async () => {
        await headerComponent.addToDo("Buy bread");
        await headerComponent.addToDo("Call Cal");
        await mainComponent.markAsDone("Call Cal");
      });

      await test.step("THEN All is selected and both todos are shown", async () => {
        await expect(footerComponent.filterAll).toHaveClass(/selected/);
        await expect(mainComponent.todoItems).toHaveText([
          "Buy bread",
          "Call Cal",
        ]);
      });
    },
  );

  test(
    "Returning to All after another filter",
    { tag: ["@FLT-1.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");
      await footerComponent.showActive();

      await footerComponent.showAll();

      await expect(mainComponent.todoItems).toHaveText([
        "Buy bread",
        "Call Cal",
      ]);
    },
  );

  test(
    "Active filter shows only active todos",
    { tag: ["@FLT-2"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");

      await footerComponent.showActive();

      await expect(mainComponent.todoItems).toHaveText(["Buy bread"]);
    },
  );

  test(
    "Active filter when every todo is completed",
    { tag: ["@FLT-2.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.completeAll();

      await footerComponent.showActive();

      await expect(mainComponent.todoItems).toHaveCount(0);
    },
  );

  test(
    "Completed filter shows only completed todos",
    { tag: ["@FLT-3"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");

      await footerComponent.showCompleted();

      await expect(mainComponent.todoItems).toHaveText(["Call Cal"]);
    },
  );

  test(
    "Completed filter when no todo is completed",
    { tag: ["@FLT-3.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");

      await footerComponent.showCompleted();

      await expect(mainComponent.todoItems).toHaveCount(0);
    },
  );

  test(
    "Counter shows the number of active todos whatever filter is selected",
    { tag: ["@FLT-4"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Do dishes");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");

      await footerComponent.showAll();
      await expect(footerComponent.todoCount).toHaveText("2 items left");
      await footerComponent.showActive();
      await expect(footerComponent.todoCount).toHaveText("2 items left");
      await footerComponent.showCompleted();
      await expect(footerComponent.todoCount).toHaveText("2 items left");
    },
  );

  test(
    "Counter uses the singular for one active todo",
    { tag: ["@FLT-4.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");

      await expect(footerComponent.todoCount).toHaveText("1 item left");
    },
  );

  test(
    "Counter after all todos are completed",
    { tag: ["@FLT-4.2"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.completeAll();

      await footerComponent.showCompleted();

      await expect(footerComponent.todoCount).toHaveText("0 items left");
    },
  );

  test(
    "Completing a todo updates the visible list immediately",
    { tag: ["@FLT-5"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await footerComponent.showActive();

      await mainComponent.markAsDone("Buy bread");

      await expect(mainComponent.todoItems).toHaveText(["Call Cal"]);
    },
  );

  test(
    "Deleting a todo updates the visible list immediately",
    { tag: ["@FLT-5.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await footerComponent.showActive();

      await mainComponent.remove("Buy bread");

      await expect(mainComponent.todoItems).toHaveText(["Call Cal"]);
    },
  );

  test(
    "Un-completing a todo under the Completed filter",
    { tag: ["@FLT-5.2"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await headerComponent.addToDo("Call Cal");
      await mainComponent.markAsDone("Call Cal");
      await footerComponent.showCompleted();
      await expect(mainComponent.todoItems).toHaveText(["Call Cal"]);

      await mainComponent.markAsActive("Call Cal");

      await expect(mainComponent.todoItems).toHaveCount(0);
      await expect(
        mainComponent.todoItems.filter({ hasText: "Buy bread" }),
      ).toHaveCount(0);
    },
  );

  test(
    "The selected filter is highlighted",
    { tag: ["@FLT-6"] },
    async ({ headerComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");

      await footerComponent.showCompleted();

      await expect(footerComponent.filterCompleted).toHaveClass(/selected/);
      await expect(footerComponent.filterAll).not.toHaveClass(/selected/);
      await expect(footerComponent.filterActive).not.toHaveClass(/selected/);
    },
  );

  test(
    "Filters are not shown when there are no todos",
    { tag: ["@FLT-7"] },
    async ({ footerComponent }) => {
      await expect(footerComponent.filterAll).toBeHidden();
      await expect(footerComponent.filterActive).toBeHidden();
      await expect(footerComponent.filterCompleted).toBeHidden();
    },
  );

  test(
    "Filters disappear after the last todo is deleted",
    { tag: ["@FLT-7.1"] },
    async ({ headerComponent, mainComponent, footerComponent }) => {
      await headerComponent.addToDo("Buy bread");
      await expect(footerComponent.filterAll).toBeVisible();

      await mainComponent.remove("Buy bread");

      await expect(footerComponent.filterAll).toBeHidden();
      await expect(footerComponent.filterActive).toBeHidden();
      await expect(footerComponent.filterCompleted).toBeHidden();
    },
  );
});
