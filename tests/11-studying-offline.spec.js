const { test, expect } = require('@playwright/test');
const { openApp, button, pickNote, rating, expectCounters } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the app opens and works without a network', async ({ page, context }) => {
  await openApp(page, { settings: { newPerDay: 3 } });
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved
  await context.setOffline(true);
  await page.reload();
  await pickNote(page, 'E');
  await expect(page.getByText('✓ Right')).toBeVisible();
  await rating(page, 'Good').click();
  await page.reload();
  await expectCounters(page, { New: 2 });

  await button(page, 'Settings').click(); // a language never used before works too
  await page.getByLabel('Language').selectOption('Français');
  await expect(button(page, 'Terminé')).toBeVisible();
});
