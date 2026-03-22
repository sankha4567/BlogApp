import type { Page, Locator } from '@playwright/test';

export class CommentSectionComponent {
  readonly page: Page;
  readonly commentTextarea: Locator;
  readonly postCommentButton: Locator;
  readonly comments: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    this.page = page;
    this.commentTextarea = page.getByPlaceholder('Write a comment...');
    this.postCommentButton = page.getByRole('button', { name: 'Post Comment' });
    this.comments = page.locator('[class*="py-4"]').filter({ has: page.locator('.text-sm.font-medium') });
    this.emptyState = page.getByText('No comments yet');
  }

  async postComment(text: string) {
    await this.commentTextarea.fill(text);
    await this.postCommentButton.click();
  }

  getReplyButton(index: number) {
    return this.comments.nth(index).getByRole('button', { name: 'Reply' });
  }

  getEditButton(index: number) {
    return this.comments.nth(index).getByRole('button', { name: 'Edit' });
  }

  getDeleteButton(index: number) {
    return this.comments.nth(index).getByRole('button', { name: 'Delete' });
  }
}
