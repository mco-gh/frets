const { test, expect } = require('@playwright/test');
const { card, progress, openApp, rate, showAnswer, rating, expectPlace, LOW_E, expectCounters, stat, expectDone } = require('./helpers');

test('a forgotten note returns in the same session until it is remembered', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    progress: progress({ '6-0': card(30, 0), '6-1': card(10, 0), '6-3': card(10, 0) }),
  });
  await rate(page, 'Again'); // the open string
  await expectCounters(page, { Learning: 1, Review: 2 });

  // It no longer counts as learned or mastered.
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(stat(page, 'Notes learned')).toHaveText('2');
  await expect(stat(page, 'Mastered')).toHaveText('0');
  await page.getByRole('link', { name: 'Study' }).click();

  await rate(page, 'Good');
  await rate(page, 'Good');
  for (const name of ['Again', 'Good']) {
    await showAnswer(page);
    await expectPlace(page, 'E', LOW_E('open'));
    await rating(page, name).click();
  }
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('3');
});
