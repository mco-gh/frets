// Shared helpers: a fixed clock, seeded progress, and ways to find things as a user would.
// Changes to this file need the user's approval (see .claude/hooks).
const { expect } = require('@playwright/test');

const DAY_MS = 864e5;
const NOON = Date.UTC(2026, 0, 15, 12); // Thursday 15 January 2026, 12:00 (tests run in UTC)

/** Day number of the fixed "today", as the app stores it. */
const TODAY = Math.floor(NOON / DAY_MS);

/** A saved card: gap between reviews in days, and when it is due relative to today. */
const card = (gap, dueIn, { ease = 2.5, reviews = 3, lapses = 0 } = {}) => [gap, ease, TODAY + dueIn, reviews, lapses];

/** Saved progress from cards keyed by position id ("6-0" is the 6th string, open) and a log keyed by days ago. */
const progress = (cards, answersByDaysAgo = {}) => ({
  v: 1,
  cards,
  daily: { day: -1, new: 0, rev: 0, done: 0, extra: 0 },
  log: Object.fromEntries(Object.entries(answersByDaysAgo).map(([ago, n]) => [TODAY - ago, n])),
});

/**
 * Open the app at the fixed date. Seeds are written once, before the app first
 * starts, so whatever the app saves afterwards survives reloads.
 */
async function openApp(page, { settings, progress: saved, at = '/' } = {}) {
  const entries = [];
  if (saved) entries.push(['frets:progress', saved]);
  // One string at a time from the low E, so tests know which notes come up:
  // E, F, G, A, B, C, D (frets 0, 1, 3, 5, 7, 8 and 10 of the 6th string)...
  if (settings) entries.push(['frets:settings', { order: 'string', ...settings }]);
  await page.addInitScript((seed) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 'yes');
    for (const [key, value] of seed) localStorage.setItem(key, JSON.stringify(value));
  }, entries);
  await page.clock.setFixedTime(NOON);
  await page.goto(at);
}

/** Come back `days` days after the fixed date. */
async function returnAfter(page, days) {
  await page.clock.setFixedTime(NOON + days * DAY_MS);
  await page.reload();
}

const button = (page, name) => page.getByRole('button', { name });
const showAnswer = (page) => button(page, 'Not sure? Show the answer').click();
/** The rating buttons read like "Good 25 d 3": label, next gap, shortcut key. */
const rating = (page, name) => button(page, new RegExp(`^${name}\\b`));

async function rate(page, name) {
  await showAnswer(page);
  await rating(page, name).click();
}

/** The note and its position, on the back of the current card: expectPlace(page, 'E', '6th string (Low E), open'). */
async function expectPlace(page, note, where) {
  for (const text of [note, where]) {
    await expect(page.getByRole('paragraph').filter({ hasText: text, visible: true }).and(page.getByText(text, { exact: true }))).toBeVisible();
  }
}

/** Pick a note on the keys under the card. */
const pickNote = (page, note) => page.getByRole('group', { name: 'Which note is it?' }).getByRole('button', { name: note, exact: true }).click();

const LOW_E = (fret) => `6th string (Low E), ${fret}`;

/** The New / Learning / Review counters above the card. */
async function expectCounters(page, counters) {
  for (const [name, n] of Object.entries(counters)) {
    await expect(page.getByRole('listitem').filter({ hasText: new RegExp(`^${n} ${name}$`) })).toBeVisible();
  }
}

/** A labelled number, such as "Day streak". */
const stat = (page, label) => page.locator('dl > div')
  .filter({ has: page.getByRole('term').filter({ hasText: new RegExp(`^${label}$`) }), visible: true })
  .getByRole('definition');

const expectDone = (page) => expect(page.getByRole('heading', { name: 'All done for today' })).toBeVisible();

module.exports = {
  card, progress, openApp, returnAfter, button, showAnswer, rating, rate, pickNote, LOW_E, expectPlace, expectCounters, stat, expectDone,
};
