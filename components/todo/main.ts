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
      .click();
  }

  async markAsActive(text: string) {
    await this.todoItems
      .filter({ hasText: text })
      .getByLabel("Toggle Todo")
      .click();
  }

  async remove(text: string) {
    const todo = this.todoItems.filter({ hasText: text });
    await todo.hover();
    await todo.getByLabel("Delete").click();
  }

  async completeAll() {
    await this.markAllAsComplete.check();
  }
}
