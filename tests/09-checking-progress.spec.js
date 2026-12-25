const { test, expect } = require('@playwright/test');
const { card, progress, openApp, stat } = require('./helpers');

test('the numbers match the study history', async ({ page }) => {
  await openApp(page, {
    settings: { strings: [6, 5] },
    progress: progress(
      {
        '6-0': card(30, 5), // mastered
        '6-1': card(21, 1), // mastered: exactly 3 weeks
        '6-3': card(20, 5), // young
        '5-0': card(10, -4), // young, overdue: counts as due today
        '5-2': card(0, 0), // learning, due today
        '4-0': card(10, 1), // young, but its string is paused: not counted
      },
      // Studied yesterday and the two days before; the gap on day 4 ends the streak.
      { 1: 4, 2: 5, 3: 6, 5: 7 },
    ),
  });
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(stat(page, 'Day streak')).toHaveText('3');
  await expect(stat(page, 'Notes learned')).toHaveText('4');
  await expect(stat(page, 'Mastered')).toHaveText('2');
  await expect(stat(page, 'Total reviews')).toHaveText('22');

  // Two strings of 22 frets have 28 natural notes.
  await expect(page.getByRole('region', { name: 'Mastery' }).getByRole('listitem')).toHaveText(['Mastered2', 'Young2', 'Learning1', 'Not seen23']);
  const strings = page.getByRole('region', { name: 'By string' }).getByRole('listitem');
  await expect(strings.nth(0)).toHaveText('6th string · Low E3 / 14');
  await expect(strings.nth(1)).toHaveText('5th string · A1 / 14');
  await expect(strings.nth(2)).toHaveText('4th string · Dpaused0 / 0');

  const due = page.getByRole('region', { name: /^Reviews due/ });
  await expect(due.getByRole('listitem')).toHaveCount(14);
  await expect(due.getByRole('listitem', { name: 'Thursday, January 15: 2' })).toBeVisible();
  await expect(due.getByRole('listitem', { name: 'Friday, January 16: 1' })).toBeVisible();
  await expect(due.getByRole('listitem', { name: 'Tuesday, January 20: 2' })).toBeVisible();
});
