const { test, expect } = require('@playwright/test');
const { openApp, pickNote, rating, expectPlace, LOW_E, stat, expectDone } = require('./helpers');

test('the note keys say whether you were right', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 2 } });
  await pickNote(page, 'E');
  await expect(page.getByText('✓ Right')).toBeVisible();
  await expect(rating(page, 'Good')).toBeFocused(); // the likely rating is ready
  await rating(page, 'Good').click();

  await pickNote(page, 'B');
  await expect(page.getByText('✗ You picked B')).toBeVisible();
  await expectPlace(page, 'F', LOW_E('1st fret'));
  await expect(rating(page, 'Again')).toBeFocused();
});

test('notes and ratings can be typed, sharps with Shift', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 3, accidentals: true } });
  for (const [key, where] of [['e', 'open'], ['f', '1st fret'], ['Shift+F', '2nd fret']]) {
    await expect(page.getByText('Name this note')).toBeVisible();
    await page.keyboard.press(key);
    await expect(page.getByText('✓ Right')).toBeVisible();
    await expect(page.getByText(LOW_E(where), { exact: true })).toBeVisible();
    await page.keyboard.press('3');
  }
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('3');
});
