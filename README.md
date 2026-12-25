# Brian Runnells

A personal site built with Astro, TypeScript, and plain CSS. The homepage is a
scroll-driven timeline that runs from a GeoCities homepage to the Helios design
system, with each era borrowing the visual language of its own period. A linked
case study at `/work/helios/` tells that story as a set of decisions, each filed
under the Helios principle it came from. Its copy lives in `src/data/site.ts`;
claim scope and sources are documented in `docs/helios-content-notes.md`.

## Develop

Use Node.js 22.12 or newer and pnpm 12.5.1.

```sh
pnpm install
pnpm dev
```

## Project sites

Side projects get their own subdomain and their own design. Each site's source
lives in its project's repository, under `site/`, and deploys from there as its
own Vercel project, so it can look like anything and break without taking the
timeline down with it. This site is the hub that links them.

| Site                          | Source                              |
| ----------------------------- | ----------------------------------- |
| `brianrunnells.com`           | this repository                     |
| `jam-cache.brianrunnells.com` | `site/` in the Jam Cache repository |
| `3dpo.brianrunnells.com`      | `site/` in the 3-DPO repository     |

What holds them together is small on purpose:

- `sideProjects` in `src/data/site.ts` lists every project. Links to a subdomain
  open in place; links that leave get a new tab.
- Every project site opens with the same breadcrumb, Brian Runnells / Side
  projects / this project, in its own type and colour.
- `https://brianrunnells.com/#projects` is the address they link back to. Era
  ids are numbered and can move; this one should not.

To add one: build it in the project's repository with that breadcrumb, import
the repository in Vercel with Root Directory `site`, add
`<name>.brianrunnells.com` under Domains, then list it in `sideProjects`. List
it last, so the homepage never links to a site that isn't there yet.

They are separate deployments rather than host-based rewrites in one because
Vercel serves a matching file before it considers a rewrite, so every subdomain
would get the timeline's `index.html` at `/`.

## Formatting

Run `pnpm format` to format source and documentation, or `pnpm format:check`
to check without writing. Prettier uses the Astro plugin for `.astro` files and
respects the repository’s EditorConfig and Git ignore rules.

## Verify and preview

```sh
pnpm check
pnpm test
pnpm preview
```

The test command builds the site, checks the generated HTML with
`validate-build.mjs` (required routes, profile destinations, metadata, heading
structure, internal links, linked assets), then runs the accessibility suite in
a browser. Production output is in `dist/`.

## Accessibility

The site targets WCAG 2.2 Level AA, checked by Playwright tests in `tests/`
(`pnpm test:a11y`, also part of `pnpm test`). They run against the production
build in a real browser. Axe evaluates supported accessibility rules using the
rendered DOM and computed styles; additional tests measure target geometry,
focus ring contrast and focus occlusion. Automated checks cover part of WCAG;
they do not certify full compliance.

The suite runs at three viewports, because the layout changes substantially:
1440x900, 1280x620 (short enough to squeeze the rail), and 375x812 (where the
rail becomes the dock). It covers axe's wcag2a through wcag22aa rules on both
pages, plus checks those rules cannot express:

- the hero photograph is present and its bytes actually decoded
- every `<img>` has non-empty alt text, since nothing here is decorative
- interactive targets are at least 24x24 (2.5.8)
- the marquee's pause control works and toggles `aria-pressed` (2.2.2)
- tabbing never leaves focus behind the fixed dock (2.4.11)
- reduced motion reveals all content immediately
- the page is complete and static with JavaScript disabled
- failed JavaScript requests leave the page readable
- narrow 320px layouts work with increased text spacing
- the current mobile era stays visible within the scrolling dock
- playful controls work with keyboard input and expose their state

Career copy is distilled from Brian's LinkedIn profile. See
`CONTENT-SOURCES.md` for the specific claims and their scope.

Two design decisions follow. The era pastiches keep their period palettes, but
several colours are shifted from the source design to clear AA — the
ClimbingNarc call to action uses dark text on its orange rather than white,
which failed at 2.73:1. And the GeoCities marquee only animates when JavaScript
is running, because that is what supplies the pause control; with no script it
is static, so 2.2.2 has nothing to pause.

Playwright uses the Chrome already installed on the machine (`channel:
'chrome'`) rather than downloading its own build.

## Images

`public/images/longs-dawn.webp` opens the Helios case study, and the full-size
`longs-dawn.jpeg` is behind the GeoCities “Climbing Pix” link.
`public/images/climbingnarc-logo.jpg` is the ClimbingNarc mark. The still moons
in `src/assets/images` are rendered from NASA data by `scripts/render-moon.py`.

`public/images/moon-albedo.jpg` is the lunar texture used by the WebGL moon. It
is `lroc_color_poles_1k.jpg` from NASA's Scientific Visualization Studio CGI
Moon Kit, built from Lunar Reconnaissance Orbiter data. NASA imagery is public
domain and carries no attribution requirement, though crediting the source is
courteous. A Creative Commons alternative was deliberately avoided so the site
takes on no share-alike obligation.

Source: https://svs.gsfc.nasa.gov/4720/

## Deployment

Production runs on Vercel at `https://brianrunnells.com`. The Astro configuration
defaults to this origin; `SITE_URL` can override it. Vercel also sets this variable
for Production. Canonical URLs, sitemap entries, structured data, and social
image URLs all use that origin.

```sh
SITE_URL=https://brianrunnells.com pnpm build
```

Project subdomains deploy separately; see [Project sites](#project-sites).

The main site is a timeline plus the Helios case study. The previous `/about/`, `/projects/`, and
`/work/<slug>/` routes have been removed; review whether hosting should redirect
them to `/` before switching production. Hosting should serve the generated
`404.html` for missing URLs.

Google Search Console uses a verified Domain property for `brianrunnells.com`.
Keep its verification TXT record in Vercel DNS (DreamHost is the registrar,
but the domain uses Vercel nameservers). The submitted sitemap is
`https://brianrunnells.com/sitemap.xml`.

The old Ember site remains in Git history. The repository's default branch is
`main`.
