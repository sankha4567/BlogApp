import { test as teardown } from '@playwright/test';

teardown('cleanup test data', async () => {
  console.log('Global teardown: test suite completed');
});
