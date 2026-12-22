# Three homepage options

Throwaway prototypes for a homepage that leads with Brian's work. Vercel preview deployments serve them
at `/prototypes/`. Production, local and CI builds leave them out.

```sh
python3 -m http.server 4398   # from the repository root
open http://localhost:4398/prototypes/
```

The yellow bar switches between prototypes, hides the gap notes, and removes the
moon and the jokes. The bar and the notes are scaffolding.

| Prototype           | Structure                                 | Job of the moon                            |
| ------------------- | ----------------------------------------- | ------------------------------------------ |
| `both-halves.html`  | What he led beside what he built, by year | Half and half at the top, whole at the end |
| `backwards.html`    | The timeline, starting today              | Full today, waning into the 1990s          |
| `the-decision.html` | One hard decision, then everything else   | The full stop after the headline           |

## Claims

Checked 22 December 2026. Counts will drift, so refresh them before publishing.

| Claim                                               | Source                                                             | Whose work            |
| --------------------------------------------------- | ------------------------------------------------------------------ | --------------------- |
| Leads nearly 40 people                              | `src/data/site.ts`                                                 | Brian                 |
| 100+ designers and engineers, 20,000+ instances     | `docs/helios-content-notes.md`; historical, no public confirmation | The team              |
| Argued for replacing the system, against pushback   | Brian's account, same notes                                        | Brian                 |
| 884 commits, fifth by count                         | GitHub contributors API, `hashicorp/design-system`                 | Brian                 |
| 123 pull requests in 2022                           | GitHub search; at least two in total are automated release pulls   | Brian                 |
| Icons, releases, linting, visual tests              | Titles of those pull requests                                      | Brian                 |
| Three Ember and AI projects                         | Their public READMEs                                               | Brian                 |
| 20+ people at Heroku, tests 90% faster              | `src/data/site.ts`                                                 | Brian                 |
| Fixes to Ember                                      | 33 pull requests to the `emberjs` organization, 2014 to 2018       | Brian                 |
| 1,332 posts, 9,574 comments                         | climbingnarc.com                                                   | Brian and his readers |
| "arguably the most popular climbing blog out there" | Splitter Choss, 9 March 2010                                       | BJ Sbarra's words     |
| Live scoring, one over a pool                       | The 2014 site in this repository's history (`3f8161f`)             | Brian                 |

## Checks

- `measure.mjs` finds where each fact sits, page length, overflow and axe
  violations, against the current homepage.
- `check-moon.mjs` compares the date code with the US Naval Observatory.
- `assets/render-moon.py` renders the moons and prints their lit fraction.

None of these show that the page persuades anyone. That takes readers.

## Reader test

Five people who lead design or engineering teams and don't know Brian well.
A different five see the current site first, as the baseline.

1. Show the page for 10 seconds, then hide it. What does he do? At what level?
2. Give it back for two minutes. What is he best at? What proof do you remember?
3. What's missing, or what do you doubt?
4. What would you ask him about?

Pass, decided in advance: four of five say in their own words that he leads
_and_ builds, four of five recall one specific piece of evidence, and nobody
remembers only the moon.
