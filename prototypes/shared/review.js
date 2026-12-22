import { nextFullMoon } from './full-moon.js';

const root = document.documentElement;
const pages = [
  ['both-halves.html', 'A. Both halves'],
  ['backwards.html', 'B. Backwards'],
  ['the-decision.html', 'C. The decision'],
];
const params = new URLSearchParams(location.search);
for (const name of ['clean', 'plain', 'no-gaps'])
  if (params.has(name)) root.classList.add(name);

const bar = document.createElement('nav');
bar.className = 'review';
bar.setAttribute('aria-label', 'Prototype review');
for (const [href, label] of pages) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = label;
  if (location.pathname.endsWith(href))
    link.setAttribute('aria-current', 'page');
  bar.append(link);
}
for (const [name, label] of [
  ['no-gaps', 'Hide gaps'],
  ['plain', 'No moon, no jokes'],
]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-pressed', String(root.classList.contains(name)));
  button.addEventListener('click', () =>
    button.setAttribute('aria-pressed', String(root.classList.toggle(name))),
  );
  bar.append(button);
}
document.body.prepend(bar);

for (const element of document.querySelectorAll('[data-next-full]'))
  element.textContent = nextFullMoon().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Denver',
  });
