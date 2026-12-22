/**
 * Full moon times from Meeus, Astronomical Algorithms, chapter 49.
 *
 * `src/lib/moon.ts` steps forward by the average lunar month, but real months
 * differ from the average by hours. These are the largest periodic corrections,
 * which bring the time to within a few minutes and so nearly always the right
 * day. `check-moon.mjs` compares it with the US Naval Observatory's table.
 */
const rad = (degrees) => (degrees * Math.PI) / 180;

export function fullMoon(index) {
  const k = index + 0.5;
  const T = k / 1236.85;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const sun = rad(2.5534 + 29.1053567 * k);
  const moon = rad(201.5643 + 385.81693528 * k + 0.0107582 * T * T);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T * T);
  const node = rad(124.7746 - 1.56375588 * k + 0.0020672 * T * T);
  const s = Math.sin;
  const day =
    2451550.09766 +
    29.530588861 * k +
    0.00015437 * T * T -
    0.40614 * s(moon) +
    0.17302 * E * s(sun) +
    0.01614 * s(2 * moon) +
    0.01043 * s(2 * F) +
    0.00734 * E * s(moon - sun) -
    0.00515 * E * s(moon + sun) +
    0.00209 * E * E * s(2 * sun) -
    0.00111 * s(moon - 2 * F) -
    0.00057 * s(moon + 2 * F) +
    0.00056 * E * s(2 * moon + sun) -
    0.00042 * s(3 * moon) +
    0.00042 * E * s(sun + 2 * F) +
    0.00038 * E * s(sun - 2 * F) -
    0.00024 * E * s(2 * moon - sun) -
    0.00017 * s(node);
  const DELTA_T = 70; // Seconds between dynamical and civil time, this decade.
  return new Date((day - 2440587.5) * 864e5 - DELTA_T * 1000);
}

export function nextFullMoon(now = Date.now()) {
  let index = Math.floor((now - Date.UTC(2000, 0, 6)) / 864e5 / 29.530588861);
  index -= 2;
  while (fullMoon(index) < now) index += 1;
  return fullMoon(index);
}
