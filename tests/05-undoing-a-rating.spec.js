const { test, expect } = require('@playwright/test');
const { card, progress, openApp, button, rate, showAnswer, rating, expectPlace, LOW_E, expectCounters, stat } = require('./helpers');

test('undo brings back the card, the counters and the saved progress', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    progress: progress({ '6-0': card(10, 0), '6-1': card(10, 0) }),
  });
  await expect(button(page, 'Undo')).toBeHidden();
  await rate(page, 'Again');
  await expectCounters(page, { Learning: 1, Review: 1 });
  await button(page, 'Undo').click();
  await expectCounters(page, { Learning: 0, Review: 2 });
  await expect(button(page, 'Undo')).toBeHidden();

  // The undo was saved: after a reload the note still has its original schedule.
  await page.reload();
  await expectCounters(page, { Learning: 0, Review: 2 });
  await showAnswer(page);
  await expectPlace(page, 'E', LOW_E('open'));
  await expect(rating(page, 'Good')).toContainText('25 d');
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(stat(page, 'Total reviews')).toHaveText('0');
});
