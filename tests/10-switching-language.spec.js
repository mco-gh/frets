const { test, expect } = require('@playwright/test');
const { openApp, button, rate, showAnswer, expectPlace, LOW_E } = require('./helpers');

test('the interface changes language while the card stays put', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 5 } });
  await rate(page, 'Good');
  await showAnswer(page);
  await expectPlace(page, 'F', LOW_E('1st fret'));

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await expect(page.getByText(/^6e corde .*1re case$/)).toBeVisible(); // the same note, still showing its answer
  await page.reload();
  await expect(page.getByRole('link', { name: 'Manche' })).toBeVisible();
});
