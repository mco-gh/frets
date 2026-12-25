const { test, expect } = require('@playwright/test');
const { openApp, button, rate, rating, expectCounters, stat, expectDone } = require('./helpers');

test('a new learner studies the day\'s notes and finishes', async ({ page }) => {
  await openApp(page); // nothing saved: a genuine first visit with default settings
  await expectCounters(page, { New: 10, Learning: 0, Review: 0 });
  await expect(page.getByText('Name this note')).toBeVisible();
  await expect(rating(page, 'Good')).toBeHidden();

  await rate(page, 'Easy'); // back in 4 days, so not due tomorrow
  await expectCounters(page, { New: 9 });
  for (let i = 0; i < 9; i++) await rate(page, 'Good');

  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('10');
  await expect(stat(page, 'Day streak')).toHaveText('1');
  await expect(stat(page, 'Due tomorrow')).toHaveText('19'); // 9 reviews + 10 new notes

  await button(page, 'Learn 10 more new notes').click();
  await expectCounters(page, { New: 10 });
});
