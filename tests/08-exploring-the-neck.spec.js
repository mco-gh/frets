const { test, expect } = require('@playwright/test');
const { card, progress, openApp } = require('./helpers');

test('the neck names every note, and tapping one tells you more', async ({ page }) => {
  await openApp(page, { progress: progress({ '5-3': card(10, 4), '6-8': card(30, 9) }) });
  await page.getByRole('link', { name: 'Neck' }).click();
  await expect(page.getByLabel(/^[A-G].*: .* string/)).toHaveCount(138); // 23 places on each of 6 strings
  await expect(page.getByLabel('C: 6th string (Low E), 8th fret. Mastered')).toBeVisible();
  await page.getByLabel('C: 5th string (A), 3rd fret. Young').click();

  const about = page.getByRole('dialog').filter({ visible: true });
  await expect(about).toContainText('Young · next review in 4 d');
  await expect(about).toContainText('Every C on the neck is ringed (12 in all).');
  await expect(about).toContainText('the very same pitch, C3: 6th string 8th fret');
  await about.getByRole('button', { name: 'Close' }).click();
  await expect(about).toHaveCount(0);
});

test('one note can be picked out across the neck', async ({ page }) => {
  await openApp(page);
  await page.getByRole('link', { name: 'Neck' }).click();
  const mark = (label) => page.getByLabel(label);
  const [c, g] = [mark(/^C: 5th string \(A\), 3rd fret/), mark(/^G: 5th string \(A\), 10th fret/)];
  await expect(c).toHaveText('C');
  await expect(g).toHaveText('G');
  await page.getByLabel('Hide names').check(); // to test yourself
  await expect(c).toHaveText('');
  await expect(g).toHaveText('');
  await page.getByLabel('Highlight a note').selectOption('Every G');
  await expect(g).toHaveText('G');
  await expect(c).toHaveText('');
});
