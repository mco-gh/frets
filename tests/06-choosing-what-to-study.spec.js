const { test, expect } = require('@playwright/test');
const { card, progress, openApp, button, showAnswer, expectPlace, expectCounters, stat } = require('./helpers');

const string = (page, n) => page.getByRole('group', { name: 'Strings' }).getByRole('checkbox').nth(6 - n); // 6th to 1st

test('fewer frets and strings pause cards, and their progress is kept', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    progress: progress({ '6-0': card(10, 0), '6-12': card(10, 0), '5-0': card(10, 0) }),
  });
  await expectCounters(page, { Review: 3 });
  await button(page, 'Settings').click();
  await page.getByLabel('Number of frets').fill('5');
  await string(page, 6).uncheck();
  await button(page, 'Done').click();
  await expectCounters(page, { Review: 1 });
  await showAnswer(page);
  await expectPlace(page, 'A', '5th string (A), open');

  await page.reload();
  await button(page, 'Settings').click();
  await expect(page.getByLabel('Number of frets')).toHaveValue('5');
  await page.getByLabel('Number of frets').fill('22');
  await string(page, 6).check();
  await button(page, 'Done').click();
  await expectCounters(page, { Review: 3 });
});

test('sharps and flats can be added, and one string always stays', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 0, strings: [6] } });
  const key = (name) => page.getByRole('group', { name: 'Which note is it?' }).getByRole('button', { name });
  await button(page, 'Settings').click();
  await string(page, 6).click();
  await expect(page.getByText('Keep at least one string.')).toBeVisible();
  await expect(string(page, 6)).toBeChecked();
  await page.getByLabel('New cards per day').fill('30');
  await page.getByLabel('Number of frets').fill('11');
  await button(page, 'Done').click();
  await expectCounters(page, { New: 7 }); // E F G A B C D
  await expect(key('C♯ / D♭')).toHaveCount(0);

  await button(page, 'Settings').click();
  await page.getByLabel('Include sharps and flats').check();
  await button(page, 'Done').click();
  await expectCounters(page, { New: 12 });
  await expect(key('C♯ / D♭')).toBeVisible();
});
