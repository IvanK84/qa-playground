import type { Page, Locator } from "@playwright/test";

export class MainComponent {
  public readonly todoItems: Locator;
  private readonly markAllAsComplete: Locator;

  constructor(public readonly page: Page) {
    this.todoItems = this.page.getByTestId("todo-item");
    this.markAllAsComplete = this.page.getByLabel("Mark all as complete");
  }

  async markAsDone(text: string) {
    await this.todoItems
      .filter({ hasText: text })
      .getByLabel("Toggle Todo")
      .check();
  }

  async markAsActive(text: string) {
    await this.todoItems
      .filter({ hasText: text })
      .getByLabel("Toggle Todo")
      .click(); // Under the Active or Completed filter the row disappears after the click, so .uncheck() can't re-verify it
  }

  async remove(text: string) {
    const todo = this.todoItems.filter({ hasText: text });
    await todo.hover();
    await todo.getByLabel("Delete").click();
  }

  async completeAll() {
    await this.markAllAsComplete.check();
  }

  async toggleText(text: string) {
    await this.todoItems
    .filter({ hasText: text })
    .getByLabel("Toggle Todo")
    .click(); // Under the Active or Completed filter the row disappears after the click, so .check() can't re-verify it
  }
}
