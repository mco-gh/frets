const { test, expect } = require('@playwright/test');
const {
  card, progress, openApp, returnAfter, button, showAnswer, rating, rate, expectPlace, LOW_E, expectCounters, stat, expectDone,
} = require('./helpers');

test('due notes come up, and the rating decides when they come back', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    // The open string and the 1st fret are due today; the 3rd fret is not due for 40 days.
    progress: progress({ '6-0': card(10, 0), '6-1': card(10, 0), '6-3': card(40, 40) }),
  });
  await expectCounters(page, { New: 0, Learning: 0, Review: 2 });
  await showAnswer(page);
  await expectPlace(page, 'E', LOW_E('open'));
  await expect(rating(page, 'Hard')).toContainText('12 d');
  await expect(rating(page, 'Good')).toContainText('25 d');
  await rating(page, 'Good').click();
  await rate(page, 'Hard');
  await expectDone(page);
  await page.reload();
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('2');

  // 12 days later only the "Hard" note is due; the "Good" one follows on day 25.
  await returnAfter(page, 11);
  await expectDone(page);
  await returnAfter(page, 12);
  await expectCounters(page, { Review: 1 });
  await showAnswer(page);
  await expectPlace(page, 'F', LOW_E('1st fret'));
  await rating(page, 'Easy').click();
  await returnAfter(page, 25);
  await expectCounters(page, { Review: 1 });
  await showAnswer(page);
  await expectPlace(page, 'E', LOW_E('open'));
});

test('the daily limits cap new notes and reviews', async ({ page }) => {
  const due = Object.fromEntries([0, 1, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19].map((fret) => [`6-${fret}`, card(10, 0)]));
  await openApp(page, { settings: { newPerDay: 0 }, progress: progress(due) });
  await expectCounters(page, { New: 0, Review: 12 });

  await button(page, 'Settings').click();
  await page.getByLabel('New cards per day').fill('3');
  await page.getByLabel('Maximum reviews per day').fill('10');
  await button(page, 'Done').click();
  await expectCounters(page, { New: 3, Review: 10 });

  // The session opens with a new note, then a review. What was already done
  // today still counts towards both limits after a reload.
  await rate(page, 'Good');
  await rate(page, 'Good');
  await page.reload();
  await expectCounters(page, { New: 2, Review: 9 });
});
