export function uniqueTitle(prefix = 'Test Post') {
  return `${prefix} ${Date.now()}`;
}

export function uniqueEmail(prefix = 'testuser') {
  return `${prefix}+${Date.now()}@bloghub.test`;
}

export const TEST_POST = {
  title: 'Integration Test Post',
  description: 'A post created during integration testing',
  content: 'This is the full content of the integration test post. It contains enough text to be meaningful.',
  tags: 'test, integration, playwright',
};
