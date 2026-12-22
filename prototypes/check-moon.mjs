/**
 * Compares full-moon.js, and the production helper it would replace, with the
 * US Naval Observatory's published times: node prototypes/check-moon.mjs
 */
import { nextFullMoon } from './shared/full-moon.js';

const MEAN = 29.530588853 * 864e5;
const REFERENCE = Date.UTC(2000, 0, 21, 4, 41);
const current = (now) =>
  new Date(REFERENCE + Math.ceil((now - REFERENCE) / MEAN) * MEAN);
const day = (date, timeZone) => date.toLocaleDateString('en-US', { timeZone });

const published = [];
for (let year = 2027; year <= 2031; year += 1) {
  const response = await fetch(
    `https://aa.usno.navy.mil/api/moon/phases/year?year=${year}`,
  );
  const { phasedata } = await response.json();
  for (const p of phasedata.filter((entry) => entry.phase === 'Full Moon')) {
    published.push(
      new Date(
        `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}T${p.time}Z`,
      ),
    );
  }
}

for (const [name, next] of [
  ['production', current],
  ['prototype', nextFullMoon],
]) {
  let worst = 0;
  const wrong = { 'America/Denver': 0, UTC: 0 };
  for (const actual of published) {
    const guess = next(actual.getTime() - 5 * 864e5);
    worst = Math.max(worst, Math.abs(guess - actual) / 6e4);
    for (const zone of Object.keys(wrong))
      if (day(guess, zone) !== day(actual, zone)) wrong[zone] += 1;
  }
  console.log(name, {
    moons: published.length,
    worstMinutes: Math.round(worst),
    wrongDays: wrong,
  });
}
