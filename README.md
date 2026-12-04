# Bookcase Drill Plan

A small web tool for planning flat-pack style bookcases. Enter the outside size, board
thickness, number of shelves and joint type. You get:

- a front view with clear heights and warnings, and a 3D view with outside and inside dimensions
- a cut list (copyable into a spreadsheet)
- a drilling drawing and hole table for every panel (32 mm system)
- a hardware list
- optional doors (1 or 2, full height or lower compartment) with hinge-cup and mounting-plate holes
- optional plinth (40–150 mm) with a set-back plinth rail
- back panel nailed on or slid into a groove (Nut)
- print-ready output: the whole plan (one A4 page per panel) or a single sheet
- English, German (Deutsch), with the terms used in German DIY stores, and Russian (Русский)

Built with [Bun](https://bun.sh), [Preact](https://preactjs.com) and TypeScript. The result
is a static site with no backend and no tracking. Settings are remembered in the visitor's
browser (`localStorage`).

## Development

Needs [Bun](https://bun.sh) 1.4 or newer.

```bash
bun install
bun run dev          # dev server with instant reload at http://localhost:5173
bun run test         # run the calculation tests once
bun run test:watch   # re-run tests on every change
bun run build        # type-check and build into dist/
bun run preview      # serve dist/ locally to check the build
```

Bun does everything here: the dev server, the bundler (`scripts/build.ts`) and the test runner
(`bun:test`). Plain `bun test` works too.

## Project layout

```
src/
  geometry/          All calculations. Pure TypeScript, no UI code.
    plan.ts          Panels, hole positions, cut list, hardware, warnings
    doors.ts         Door sizes, hinge positions, hinge-cup and mounting-plate holes
    plinth.ts        Plinth rail and its dowels
    back.ts          Back panel size and the groove for it
    *.test.ts        Tests for the above
    settings.ts      Defaults, input limits, loading saved settings
    format.ts        Number formatting
    types.ts         Shared types
  components/        Preact components
    SettingsForm.tsx The settings on the left
    OverviewDrawing.tsx  Front view SVG
    ThreeDView.tsx       3D view (oblique projection) with outside and inside dimensions
    PanelDrawing.tsx     Drilling drawing SVG for one panel
    PanelSheet.tsx       Drawing + hole table for one panel
    Sections.tsx         Overview, cut list, legend, hardware, tips
  i18n/              Translations
    en.ts            English texts (defines the shape every language must have)
    de.ts            German texts
    ru.ts            Russian texts
    text.ts          Turns plan data into text for one language
    context.tsx      Language state, detection and the useI18n() hook
  useSettings.ts     Settings state and localStorage
  App.tsx            Page layout
  main.tsx           Entry point
  styles/            app.css (layout, light/dark theme) and fonts.css
  assets/            favicon.svg and self-hosted web fonts (fonts/)
scripts/
  build.ts           Production build into dist/
  preview.ts         Serves dist/ locally
public/              Copied into dist/ as is (font licences)
```

Keep calculations in `src/geometry/` and add a test for every rule you change there: a wrong
number in a drilling plan ruins a panel.

### Translations

The calculations return codes (`purpose: 'camBolt'`, `{ code: 'sag', span: 964 }`), never
text. Components turn them into words with `useI18n()`, which gives:

- `m`: the message catalogue for the current language (`m.cut.title`, `m.warnings.sag(span, t)`)
- `n(value)`: a millimetre number formatted for the language (`13.5` or `13,5`)

To add a text, add it to `src/i18n/en.ts` first, then to `de.ts` and `ru.ts`. TypeScript refuses to build
while a language is missing a key, and a test fails if a German or Russian text is left identical to
the English one.

The language is picked from the saved choice, then the browser's language, else English.
The EN/DE switch is in the page header.

### Where the numbers come from

Constants at the top of `src/geometry/plan.ts`:

- `EDGE = 37` – distance of joint and shelf-pin holes from the front and back edges
- `STEP = 32` – shelf-pin spacing (32 mm system)
- `PIN_MARGIN = 64` – keeps pin holes away from fixed panels
- `holeSpecs()` – hole diameters and depths for cam locks, dowels, Confirmat screws and pins

Doors (`src/geometry/doors.ts`, constant `DOOR`):

- full-overlay doors on Ø35 mm cup hinges with 0 mm mounting plates; gaps of 1.5 mm at the
  sides, 3 mm between two doors and 2 mm top and bottom
- hinge cups Ø35 × 13, centre 21.5 mm from the door edge (4 mm drilling distance)
- 2 to 5 hinges depending on door height, about 100 mm from the door ends, moved clear of
  fixed shelves and snapped onto the shelf-pin grid so the mounting-plate holes (Ø5, 32 mm
  apart, 37 mm from the front) reuse pin holes where possible
- both side panels get the mounting-plate holes, so a single door can hang left or right

Plinth (`src/geometry/plinth.ts`, constant `PLINTH`):

- the bottom panel sits on top of the plinth; everything above moves up with it
- a plinth rail between the side panels, set back 20 mm, doweled into the underside of the
  bottom panel (Ø8 dowels about every 200 mm, 50 mm from the ends), so a cam-lock case still
  comes apart

Back panel (`src/geometry/back.ts`, constant `BACK`):

- 3 mm hardboard, nailed on (1 mm inside the outer edges) or in a groove
- groove 4 mm wide, about 45 % of the board thickness deep (at most 10 mm), 10 mm from the
  back edge, along the inside of the side panels, top and bottom
- with a groove, fixed shelves stop in front of the back panel and adjustable shelves get
  14 mm shallower

Cam-lock and hinge dimensions vary by manufacturer. Check them against your fitting's datasheet and
drill a test joint in an offcut before drilling real panels.

## Deployment

### Your own server (Docker or Podman)

The Dockerfile runs the tests, builds the site with Bun, and serves `dist/` with nginx.
The server needs neither Bun nor Node.js. Replace `user@your-server` with your own login.

```bash
rsync -av --exclude node_modules --exclude dist --exclude .git \
  ~/bookcase-drill-plan/ user@your-server:bookcase-drill-plan/
```

```bash
ssh user@your-server 'cd ~/bookcase-drill-plan && podman build -t bookcase-drill-plan . && podman rm -f bookcase && podman run -d --name bookcase -p 8080:80 --restart unless-stopped bookcase-drill-plan'
```

Without containers, run `bun run build` and copy `dist/` to any web server's document root.
Asset paths are relative, so it also works from a sub-folder.

## Fonts and privacy

The fonts (Barlow Condensed, IBM Plex Sans, IBM Plex Mono) are self-hosted in
`src/assets/fonts/`. The page makes no requests to Google or any other third party. Only the
`latin` and `latin-ext` subsets are included. All three fonts are under the SIL Open Font
License; see `src/assets/fonts/LICENSE.md` (also published as `font-licenses.md` next to the site).
