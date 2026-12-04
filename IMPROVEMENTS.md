# Reel Kit landing page — improvement plan

Ordered. Each step is independent unless it says otherwise, so you can stop after
any phase and ship. Line numbers are from `app/reel-kit/reel-kit.css` at the time
of review — grep the quoted string rather than trusting the number after you start
editing.

**Verify loop** used throughout:

```bash
npx next build && npx next start -p 3123
```

Then screenshot at the widths named in each step. Headless Chrome is enough:

```bash
CH="C:/Users/Jatin/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe"
"$CH" --headless --disable-gpu --no-sandbox --hide-scrollbars \
  --window-size=390,844 --user-data-dir=./.cud \
  --screenshot=./shot.png "http://localhost:3123/"
```

---

## Phase 1 — Blockers

(Step 1 was withdrawn after re-measurement. The real blockers are Steps 2–4.)

### Step 1. ~~Mobile overflow~~ — withdrawn, not a real defect

**This step was based on a bad measurement.** The original finding ("at 390px the
`h1` renders as `Type a topic. Ge`, the nav CTA is sliced mid-word") came from
`chrome --headless --screenshot --window-size=390,844`, which lays the page out at a
wider viewport and then crops the image to the window size. The clipping was in the
screenshot tool, not in the page.

Measured properly through CDP with an explicit viewport override, the page is clean:

```
390px   vw 390   documentElement.scrollWidth 390   overflowing elements: 0
360px   vw 360   documentElement.scrollWidth 360   overflowing elements: 0
```

The headline wraps to three lines, the pill fits, the nav CTA fits. Nothing to fix.
`body{overflow-x:clip}` stays as it is.

**If you need to check this again,** do not trust `--screenshot --window-size`. Use
an emulated viewport:

```js
await send("Emulation.setDeviceMetricsOverride",
  { width: 390, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3123/" });
// then: document.documentElement.scrollWidth === innerWidth
```

---

### Step 2. Wire the purchase path — ✅ DONE

> Shipped: both pricing CTAs now route through `STARTER_URL` / `FULL_KIT_URL`
> constants at the top of `app/page.tsx`, via a small `Buy` component that adds
> `target="_blank" rel="noopener noreferrer"` for absolute URLs. **The two constants
> are still `https://REPLACE-ME.gumroad.com/...` — fill them in.** The `.sample`
> placeholder paragraph is deleted.

**Symptom.** The funnel dead-ends in an accordion. Nav "Get the kit" → `#pricing`,
and both pricing buttons → `#faq`.

1. `app/page.tsx:198` — Starter `<a className="btn big" href="#faq">Start free</a>`
   → point at the real free-tier destination (Gumroad, Lemon Squeezy, a signup form,
   or a `mailto:`). Whatever exists today.
2. `app/page.tsx:210` — Full kit `<a className="btn hot big" href="#faq">Get the kit</a>`
   → the real checkout URL.
3. Add `target="_blank" rel="noopener noreferrer"` if checkout is off-site.
4. Delete the placeholder at `app/page.tsx:214`:

   ```jsx
   <p className="sample">Sample tiers and prices. Change them to your own before sharing.</p>
   ```

   If the prices are not final, make them final before this page is shared. Shipping
   a note telling visitors the prices are fake costs more than a wrong price.

**Verify.** Click every CTA on the rendered page. None may land on `#faq`.

---

### Step 3. Re-encode the reels — ✅ DONE (with one change)

> Shipped: all 13 reels re-encoded to 540×960, 24fps, CRF 32, AAC 64k mono,
> `+faststart`. **63 MB → 12.6 MB.** Largest file went 15.1 MB → 1.15 MB.
> Originals are recoverable with `git checkout -- public/reels`.
>
> `preload="metadata"` → `preload="none"` in `reel.tsx`, so nothing downloads until
> a reel actually plays.
>
> **Change from the plan: no poster images.** A poster would be dead weight here —
> `.reel video{opacity:0}` until `data-live`, so the poster never paints. The SVG
> art already does the poster job at zero bytes. Skip substep 3 below.
>
> **Also reverted from the plan:** the IO threshold went 0.35 → 0.5 → 0.25, not
> hover-only. Hover-only would mean touch devices never see a reel play, and the
> reels are the entire pitch. 0.25 lets the hero trio start while still half below
> the fold.

**Symptom.** 63 MB in `public/reels/`. `hooded-cat-hindi-reel.mp4` alone is 15.1 MB.
`app/reel-kit/reel.tsx:34` calls `play()` on every card entering the viewport, and
`play()` forces a full progressive download. Scrolling the skills grid pulls all 13.

1. Re-encode in place (keep a backup first):

   ```bash
   mkdir -p public/reels-src && cp public/reels/*.mp4 public/reels-src/
   for f in public/reels-src/*.mp4; do
     ffmpeg -y -i "$f" -vf "scale=720:1280:force_original_aspect_ratio=decrease" \
       -c:v libx264 -crf 30 -preset slow -r 24 -pix_fmt yuv420p \
       -c:a aac -b:a 64k -movflags +faststart \
       "public/reels/$(basename "$f")"
   done
   du -sh public/reels
   ```

   `-movflags +faststart` matters: it moves the index to the front so playback
   starts before the file finishes downloading.

2. Target under 1 MB per file, under 10 MB total.
3. Generate posters and stop relying on a fade from nothing:

   ```bash
   for f in public/reels/*.mp4; do
     ffmpeg -y -i "$f" -vframes 1 -vf "scale=360:-2" \
       "public/posters/$(basename "${f%.mp4}").jpg"
   done
   ```

   Then add `poster={`/posters/${skill.id}.jpg`}` to the `<video>` in
   `app/reel-kit/reel.tsx:52`.

4. Only play what the user is looking at. In `app/reel-kit/reel.tsx`, raise the
   IntersectionObserver threshold and cap concurrency — or simplest, play on hover
   plus always in the dialog:

   ```js
   // reel.tsx — replace the blanket IO play
   const io = new IntersectionObserver(
     ([e]) => { if (!e.isIntersecting) v.pause(); },
     { threshold: 0.35 },
   );
   // and add onPointerEnter={() => v.play().catch(() => {})} on the card
   ```

5. Add `public/reels-src/` to `.gitignore` (or delete it) so the originals don't
   land in the repo.

**Verify.** DevTools Network, throttled to Fast 3G, scroll to the skills grid.
Total transferred should be single-digit MB, not 60+.

---

### Step 4. Put a reel in the hero — ✅ DONE

> Shipped: `HERO_REELS` trio (`stickmanskill`, `hooded-cat-reel`, `faceless-shorts`)
> under the trust row, middle one raised 20px, third hidden below 760px. Reels use a
> 3/4 aspect in the hero so more fits. `.hero` bottom padding folded from 104px to
> 72px **in the existing rule at line 296** — not appended as a fourth `.hero` block.
>
> **Open question for you:** on a 1440×900 laptop you see the top ~55% of the reels.
> Video is playing above the fold, but it is a peek, not a showcase. To show them
> whole, drop the `h1` clamp max from `84px` (line 300) to ~68px, or cut `.hero`
> top padding from 96px. Both are taste calls, so I left them.

**Symptom.** 1050px of viewport, all type, then ~250px of dead black before the
first rule. You are selling 9:16 video and the first reel is below the fold.

1. In `app/page.tsx`, after the `.trust` list inside `<section className="hero">`,
   add a 3-up of the strongest reels — `stickmanskill`, `hooded-cat-reel`,
   `faceless-shorts` — reusing the existing bezel:

   ```jsx
   <div className="herotrio rise">
     {["stickmanskill", "hooded-cat-reel", "faceless-shorts"].map((id) => {
       const { s, i } = byId[id];
       return (
         <div className="bezel screen" key={id}>
           <span className="print">Reel {pad(i)}</span>
           <Reel skill={s} artKey={`h${i}`} />
         </div>
       );
     })}
   </div>
   ```

   `Reel` is already a client component, so importing it into the server page is fine.
   Add `byId` from `./reel-kit/skills` and `pad` from `./reel-kit/art` to the imports
   at the top of `app/page.tsx` — `pad` is already imported, `byId` is not.

2. CSS — append to `reel-kit.css`:

   ```css
   .herotrio{display:flex;gap:18px;margin-top:48px;justify-content:center;width:100%}
   .herotrio .screen{flex:0 1 220px}
   .herotrio .screen:nth-child(2){transform:translateY(-18px)}
   @media(max-width:700px){.herotrio .screen:nth-child(3){display:none}
     .herotrio .screen:nth-child(2){transform:none}}
   .hero .herotrio.rise{animation-delay:300ms}
   ```

3. This also absorbs the dead air, so drop `.hero{padding:96px 0 104px}` (line 296)
   to `96px 0 72px`.

**Verify.** Screenshot at 1440×900 and 390×844. A reel must be visible without
scrolling at both.

---

## Phase 2 — High value

### Step 5. Add Open Graph metadata — ✅ DONE

> Shipped: full `openGraph` + `twitter` blocks in `app/layout.tsx`, and
> `public/og.png` (1200×630, 272 KB) generated from real frames of the stickman,
> hooded-cat and faceless-shorts reels on the page’s own near-black ground.
>
> **`SITE_URL` is still `https://REPLACE-ME.com`.** Until you set it, `og:image`
> resolves to `https://replace-me.com/og.png` and no platform can fetch it.

Every share of this link currently renders as a grey box. `app/layout.tsx:12` has
only `title` and `description`.

```ts
export const metadata: Metadata = {
  metadataBase: new URL("https://YOUR-DOMAIN.com"),
  title: "Reel Kit by Jatin",
  description:
    "18 Claude skills that turn a topic, a script or a voiceover into a finished 9:16 reel with voice, captions and music.",
  openGraph: {
    type: "website",
    siteName: "Reel Kit",
    title: "Type a topic. Get a finished video reel.",
    description:
      "18 Claude skills that turn a topic, a script or a voiceover into a finished 9:16 reel. Hindi and English.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};
```

Make `public/og.png` at 1200×630: the headline on the page's near-black ground with
three reel stills. A frame grab from Step 3's poster pass is enough source material.

**Verify.** Paste the deployed URL into the X and LinkedIn preview debuggers.

---

### Step 6. Stop setting body copy in Michroma — ✅ DONE

> Shipped: Inter added as `--font-text`; `body` now `13.5px/1.75 var(--font-text)`.
> An explicit opt-in list keeps Michroma on the display layer — headlines, nav,
> eyebrows, chrome labels, LCD readouts, card and feature headings.
>
> Text sizes were nudged up afterwards (lead 15px, hero sub up to 16.5px, feature
> and step copy 13px, FAQ answers 13.5px). Inter sets smaller than Michroma at the
> same px, so a straight swap would have *shrunk* the body copy.
>
> `.legal` 9px → 10px, `.reel .badge` 8px → 9px. `.print` left at 9px: it is
> absolutely positioned inside the bezels and grows into the artwork.

Michroma is a display face. The headlines in it are the best thing on the page —
keep every one. But paragraphs, card descriptions and FAQ answers are set at
11–12.5px, letter-spaced, at 0.7 opacity, in a wide geometric face. That is the
single biggest readability cost on the site.

1. `app/layout.tsx` — add a text face:

   ```ts
   import { Michroma, Inter } from "next/font/google";
   const inter = Inter({ variable: "--font-text", subsets: ["latin"] });
   // <html lang="en" className={`${michroma.variable} ${inter.variable}`}>
   ```

2. `reel-kit.css:11` — switch the body default, and let headings opt back in:

   ```css
   body{…font:14px/1.7 var(--font-text),system-ui,sans-serif;…}
   .hero h1,.sec h2,.cta h2,.logo,.eyebrow,.print,.pill,.btn,
   [data-slot="tabs-tab"],[data-slot="accordion-trigger"],[data-slot="dialog-title"],
   .amount b,.group h3,.card h3{font-family:var(--font-michroma),sans-serif}
   ```

3. While there: raise the floor on tiny text. You have 8px (`.badge`), 9px
   (`.print`, `.legal`) and 8.5px (mobile tabs), all uppercase and tracked. Take
   nothing below 10px.

**Verify.** Read the FAQ section on a phone at arm's length.

---

### Step 7. Break the section rhythm — ✅ DONE

> You picked alternate left-aligned. Shipped: `data-split` on the Features and
> Pricing sections; a 3-row grid puts the eyebrow and heading left, the lead
> bottom-aligned beside it, and the content full width underneath. `mark` goes back
> to `inline` in those two, so the headings break on their own width. Collapses to
> left-aligned single column below 900px.
>
> `.prices` capped at 1040px rather than full bleed — at 1320px the Starter card’s
> short feature list left an obvious hole above its button.

`reel-kit.css:316` sets `.sec h2 mark{display:block}`, so every `h2` is forced to
exactly two lines with the orange half on line two, under a centred eyebrow, above a
centred lead. Six sections, identical silhouette.

- Change two sections — `features` and `pricing` are the natural candidates — to a
  left-aligned heading with the lead beside it rather than under it.
- Or let `mark` be `inline` on alternating sections so the break lands differently.
- Consider one full-bleed band (the live preview) that escapes `.wrap`'s max-width.

This is a judgement call, not a defect. Do it last in this phase.

---

### Step 8. Fix the card semantics — ✅ DONE

> Shipped: `aria-label` removed from all 18 skill cards, so the accessible name is
> now built from the heading, description and “Best for” text. The bezel and the
> `/command` pill are `aria-hidden` so they do not pad the name. Card headings
> demoted `h3` → `h4`; both `.card h3` rules in the CSS renamed to match.

`app/reel-kit/skill-groups.tsx:24`:

```jsx
<button className="card" aria-label={`${s.name}: open reel`} …>
```

The `aria-label` overrides everything inside — screen reader users get the name and
nothing else, losing the description and "Best for".

1. Delete the `aria-label`. The button's accessible name is then composed from its
   text content, which is what you want.
2. Mark the decorative parts hidden so the name stays tight:
   add `aria-hidden="true"` to the `<span className="pill">` and the bezel wrapper.
3. The card's `<h3>` is at the same level as the group's `<h3>` (`skill-groups.tsx:14`),
   so the document outline is flat. Demote the card heading to `<h4>` and add
   `.card h4` wherever `.card h3` is styled (`reel-kit.css:52` and `:379`).

**Verify.** Tab through the grid with a screen reader, or run the Accessibility pane
in DevTools over one card.

---

## Phase 3 — Motion and craft

Apply the table below. These are small, independent edits to `reel-kit.css` unless
noted.

### Step 9. Gate smooth scroll behind reduced motion — ✅ DONE

> Shipped as written. `scroll-padding-top` 84px → 68px (the announce bar scrolls
> away; only the nav stays pinned).

`reel-kit.css:112` — `html{scroll-behavior:smooth;scroll-padding-top:84px}`

```css
html{scroll-padding-top:68px}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
```

Two fixes in one: motion-sensitive users get instant jumps, and `84px` becomes
`68px` because the announce bar scrolls away — only the 68px nav stays pinned, so 84
left a gap under every anchor landing.

### Step 10. Make button hover actually transition — ✅ DONE

> Shipped, but **not** with the `::before` overlay the plan suggested.
>
> **Caught in verification:** the first pass only fixed the base `.btn`.
> `.btn.hot` and `.btn.ghost` each had their own `background:` shorthand at higher
> specificity, so the orange CTA — the most important button on the page — still
> hard-cut on hover. All four shorthands are now removed and every button runs on
> `background-color` alone. A negative
> z-index pseudo paints *behind* the parent background, so it would have been
> invisible; a positive one paints *above* the button text. Either way the inset
> bevel shadows would have been covered.
>
> Instead the bevel is now a static `background-image` overlay
> (`#ffffff1a → transparent → #0000001a`) over a solid `background-color`, and only
> the colour moves. Colours interpolate, so the hover actually transitions.
> Hover is also gated behind `@media(hover:hover) and (pointer:fine)` now, which
> it was not before.

`.btn:hover` (line 99), `.btn.hot:hover` (127) and `.btn.ghost:hover` (305) all swap
`background`, which sets `background-image`. Gradients do not interpolate, and the
transition list at line 268 only names `background-color`. Result: the hover colour
hard-cuts while the transform animates.

```css
.btn{position:relative;isolation:isolate}
.btn::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:-1;
  opacity:0;transition:opacity 150ms var(--ease-out);
  background:linear-gradient(180deg,#4b4c4f 0%,#353638 55%,#28292b 100%)}
.btn.hot::before{background:linear-gradient(180deg,#ff7a4e 0%,#ff5a24 55%,#ec4612 100%)}
@media(hover:hover) and (pointer:fine){.btn:hover::before{opacity:1}}
```

Then delete the three `:hover{background:…}` rules.

### Step 11. Fix the accordion icon — ✅ DONE

> Shipped, with a change: the box already uses `background` for its plate
> gradient, so the bars could not be a separate `background-image`. They are
> layered instead — three images in one list (horizontal bar, vertical bar, plate),
> with the vertical bar `background-size` going `2px 13px` → `2px 0` on open. It
> collapses to a real minus rather than rotating into an ×.
>
> **Took two attempts.** The first version re-declared `background-image` in the
> open state. Computed style reported the orange plate correctly, but it rendered
> as an empty dark box with orange edges — the `background:` shorthand on the
> original `[data-open]` rule was resetting the image list. The fix was to stop
> changing `background-image` at all: one constant three-layer list, bars drawn in
> `currentColor`, and only `background-size` and `background-color` move. Both now
> transition, which the first version would not have.

Line 230 sets `content:"–"` on open; line 278 overrides it with
`content:"+"!important` and line 279 rotates it 45°. A rotated `+` glyph reads as
`×` ("dismiss"), not `−` ("collapse"), and a text glyph rotates about its box
centre rather than its optical centre, so it wobbles. Replace the glyph with bars:

```css
[data-slot="accordion-trigger"]::after{content:""!important;position:relative}
[data-slot="accordion-trigger"]::after{
  background-image:linear-gradient(var(--print),var(--print)),
                   linear-gradient(var(--print),var(--print));
  background-size:14px 2px, 2px 14px;
  background-position:center, center;
  background-repeat:no-repeat;
  transition:background-size 200ms var(--ease-out),background-color 150ms ease}
[data-slot="accordion-trigger"][data-open]::after{
  background-size:14px 2px, 2px 0;transform:none}
```

Delete `content:"–"` from line 230 (keep its colour rules) and the
`transform:rotate(45deg)` on line 279.

### Step 12. Animate accordion panel height — ✅ DONE

> Shipped using ui-sdk’s own `--accordion-panel-height`, not the `grid-template-rows`
> fallback — the docs confirm the panel measures itself and exposes it.

Line 280 transitions `opacity` and `translateY(-4px)` only, so the height snaps and
the page below jumps a full paragraph before the fade finishes.

```css
[data-slot="accordion-panel"]{display:grid;grid-template-rows:1fr;
  transition:grid-template-rows 250ms var(--ease-out),opacity 200ms var(--ease-out)}
[data-slot="accordion-panel"]>*{overflow:hidden}
[data-slot="accordion-panel"][data-starting-style],
[data-slot="accordion-panel"][data-ending-style]{grid-template-rows:0fr;opacity:0}
```

If ui-sdk exposes a panel-height custom property, prefer transitioning `height`
against it — check `node_modules/@ui-sdk/react/docs/` for the accordion's exposed
vars before writing the grid version.

### Step 13. Tabs indicator — stop animating width — ✅ DONE

> Shipped, but simpler than planned. The tab list is an equal-column grid at every
> breakpoint, so `--active-tab-width` never changes — the `width` half of that
> transition had nothing to animate and only cost a layout pass per frame. Dropped
> it and kept `transform` on `cubic-bezier(.4,0,.2,1)` at 200ms. No `scaleX` trick
> needed.

`reel-kit.css:334-336` animates `width`, which triggers layout every frame, and
never animates `height` even though tab heights differ at `≤640` where labels wrap.

```css
[data-slot="tabs-indicator"]{width:100%;height:100%;
  transform:translate(var(--active-tab-left),var(--active-tab-top))
            scaleX(calc(var(--active-tab-width) / 100));
  transform-origin:left top;
  transition:transform 200ms cubic-bezier(.4,0,.2,1)}
```

Also swap `--ease-in-out` (`cubic-bezier(.77,0,.175,1)`) for `cubic-bezier(.4,0,.2,1)`.
The former is near-flat for its first 20%, which on a control people click
repeatedly reads as input lag before a snap.

### Step 14. Crossfade the reel poster — ✅ DONE

> Shipped as written.

`reel-kit.css:46` and `:48`:

```css
.reel video{opacity:0;transition:opacity .3s}
.reel[data-live] video{opacity:1}
.reel[data-live] svg,.reel[data-live] .cap,.reel[data-live] .badge{display:none}
```

`display:none` is not transitionable, so the art vanishes on frame one while the
video fades in over 300ms — 300ms of near-black hole.

```css
.reel video{opacity:0;transition:opacity 300ms var(--ease-out)}
.reel svg,.reel .cap,.reel .badge{transition:opacity 300ms var(--ease-out)}
.reel[data-live] video{opacity:1}
.reel[data-live] svg,.reel[data-live] .cap,.reel[data-live] .badge{opacity:0;pointer-events:none}
```

### Step 15. Give the terminal bullets a transition — ✅ DONE

> Shipped as written.

`reel-kit.css:192` swaps `content:"○"` → `"●"` instantly. This is the one place you
demonstrate the product working.

```css
.term li::before{content:"●";flex:none;opacity:.25;transform:scale(.7);
  transition:opacity 180ms var(--ease-out),transform 180ms var(--ease-out)}
.term li[data-done]::before{opacity:1;transform:scale(1)}
```

### Step 16. Add press feedback to the remaining pressables — ✅ DONE

> Shipped for the accordion trigger and tabs tabs.

`.feat`, `.price`, `[data-slot="tabs-tab"]` and `[data-slot="accordion-trigger"]`
have none — and the accordion trigger is a 64px-tall button sitting next to buttons
that do.

```css
[data-slot="accordion-trigger"],[data-slot="tabs-tab"]{
  transition:transform 160ms var(--ease-out),background-color 150ms ease}
[data-slot="accordion-trigger"]:active,[data-slot="tabs-tab"]:active{transform:scale(.985)}
```

### Step 17. Fix the reveal system

`app/reel-kit/reveal.tsx` adds the `.reveal` class *after* hydration, so cards paint
visible, then JS sets `opacity:0` and fades them back in. Anything already in the
viewport at hydration flashes.

**Correction:** an earlier draft claimed deep links to `#pricing` and `#preview` land
on invisible content. That was the same bad-screenshot artifact as Step 1 — measured
through CDP, `#pricing` renders fully. The code smell below is real, but it is a
polish item, not a blocker: the IntersectionObserver callback normally fires in the
same frame, so the dip is usually invisible. Capture it in slow motion before
spending time here.

Preferred fix — drop the component entirely and use CSS:

```css
.feats>*,.steps>*,.prices>*,.grid>*{
  opacity:0;transform:translateY(14px);
  animation:rise-in 400ms var(--ease-out) forwards;
  animation-timeline:view();
  animation-range:entry 0% entry 40%}
@supports not (animation-timeline: view()){
  .feats>*,.steps>*,.prices>*,.grid>*{opacity:1;transform:none;animation:none}}
```

If you keep the JS version instead, two must-fixes:

1. Render `className="reveal"` server-side in `skill-groups.tsx` / `page.tsx` so
   nothing paints visible first.
2. `reveal.tsx:5` — `DELAYS[k % 4]` is hardcoded to the 4-column layout. At the 3-col
   and 2-col breakpoints the stagger desyncs from visual rows and reads as random.
   Derive the column count from `getComputedStyle(g).gridTemplateColumns.split(' ').length`.

Either way, unify the duration: the hero's `.rise` is 600ms and the reveal is 500ms.
Pick one — 400ms — for both.

### Step 18. Respect reduced motion properly — ✅ DONE

> Shipped. `*{animation:none}` scoped to `.rise, .reveal, [class^="a-"]`.
>
> **Narrower than planned on video:** reduced motion now suppresses *autoplay* in
> the hero and the grid, but the dialog still plays. Opening a card is an explicit
> request to watch a reel — gating that too would have left those users with a
> static frame and a “sound turns on once this reel is added” message.
>
> **Also caught in verification:** the new tabs-indicator rule (Step 13) sits later
> in the file than the existing reduced-motion override, so it was re-enabling the
> slide. A reduced-motion block now closes the file. Measured with
> `Emulation.setEmulatedMedia`: `tabsIndicator: none`, `playing: 0`,
> `scrollBehavior: auto`.

Two problems in `reel-kit.css:287`:

- `*{animation:none!important}` is a sledgehammer that will kill every future
  spinner and loading indicator. Scope it:
  `.rise,.reveal,[class^="a-"]{animation:none!important}`
- It does not touch video. 13 looping autoplaying reels are the largest source of
  motion on the page. In `app/reel-kit/reel.tsx`, before the `play()` calls:

  ```js
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ```

  The poster from Step 3 then stands in.

### Step 19. Stop the off-screen paint loop — ✅ DONE

> Shipped as written — `data-off` toggled from the existing IntersectionObserver.
>
> Verified: 19 of 22 reels carry `data-off` on load; only the 3 hero reels play.

`reel-kit.css:105` — `.a-draw{stroke-dasharray:600;animation:draw 4s ease-in-out infinite}`.
`stroke-dashoffset` is not composite-only; it repaints every frame, forever, on every
card using the `sketch`, `curve` and `body` art, whether on screen or not.

Simplest fix — pause the loops on cards that aren't visible. In `reel.tsx`'s existing
IntersectionObserver callback, toggle an attribute on the wrapper:

```js
box.current!.toggleAttribute("data-off", !e.isIntersecting);
```

```css
.reel[data-off] *{animation-play-state:paused!important}
```

---

## Phase 4 — Cleanup

### Step 20. Delete the dead CSS — ✅ DONE

> Shipped: 33 rules removed (`.mast`, `.brand`, `.meta`, `.intro`, `.counter`,
> `.device`, `.dots`, `.tag`, `.works`, `#hScreen`, `.hero h1 .l`, plus `.sample`,
> which Phase 1 orphaned when it deleted the placeholder paragraph).
>
> **The bash substring grep in the original plan was unsafe** — it counted `.tag`
> inside `.pilltag` and reported `a-bob`/`on`/`off`/`reveal` as dead when they come
> from the SVG strings in `art.ts` and from `reveal.tsx`’s `classList.add`. Used a
> parser that reads `className` out of the TSX and matches whole class names.

These style a hero device that no longer exists in `app/page.tsx` — roughly 30 lines:

`.mast`, `.brand`, `.intro`, `.counter`, `.device`, `.dots`, `#hScreen`, `.works`, `.tag`

Confirm before deleting:

```bash
for c in mast brand intro counter device dots hScreen tag works; do
  printf "%-10s css:%s tsx:%s\n" "$c" \
    "$(grep -c "$c" app/reel-kit/reel-kit.css)" \
    "$(grep -rho "$c" app/*.tsx app/reel-kit/*.tsx | wc -l)"
done
```

### Step 21. Flatten the override layers — ✅ DONE

> Shipped, and **verified rather than eyeballed.** 74 duplicate rule blocks folded
> away; 0 duplicated selectors remain. 463 → 385 lines.
>
> Method: snapshot every computed property for 64 representative selectors from the
> live page, fold, re-snapshot, diff. Result was **byte-identical** (800,457 bytes
> both runs), so the cascade is provably unchanged. `@media` blocks were copied
> through verbatim, so responsive behaviour could not shift.
>
> The count was higher than the plan’s table because Phases 2 and 3 appended rules
> rather than folding them in.

The stylesheet is five patch layers appended over each other. None of this is
visible today; all of it triples the cost of the next change.

| Duplicate | Where |
| --- | --- |
| `.hero` declared three times (grid, then flex, then padding-only) | lines 130, 247, 296 |
| `.cta` declared four times; padding set in three of them | lines 235, 342, 347, 370 |
| `.sec h2{max-width:20ch}` then `{max-width:none}` | lines 312, 317 |
| `.card` has two competing transitions (`translate` vs `transform`) | lines 38, 270 |
| `.term li` transition declared twice | lines 190, 285 |
| Dialog `scale:.97` then `scale:.96` | lines 58, 277 |
| `[data-slot="tabs-tab"]{position:relative;z-index:1}` twice on one line | line 328 |

Work bottom-up: for each duplicate, fold the later value into the earlier rule and
delete the override. Rebuild and screenshot after each fold — the later layers are
load-bearing even where they look redundant.

### Step 22. Fill the content gaps — ✅ DONE

> Shipped the parts that do not need new footage.
>
> The footnote no longer advertises the gap — it now reads “Reels play muted. Open
> one to turn the sound on.” The per-card “Style preview” badge stays, because
> labelling the five specific cards is honest where a global apology was not.
>
> No Devanagari anywhere in the UI, so there was nothing to tag there. What does
> need tagging is the audio and the romanised caption: `Skill` gained optional
> `lang` / `capLang`, set to `hi` and `hi-Latn` on `hooded-cat-hindi-reel`, applied
> to the `<video>` and the on-reel caption (`cap:'suno dhyaan se'`).
>
> **Still open:** five skills have no reel file. That needs you to record them.

- Five skills have no reel file and show the "Style preview" badge:
  `famous-repurpose-ig`, `split-panel-talking-reel`, `stream-clips`,
  `styled-split-reel`, `trial-reel-video-editor`. Record them, or stop drawing
  attention to the gap — delete the footnote at `app/page.tsx:116`
  ("Cards show a style preview until each sample reel is added").
- Hindi copy and the Hindi reels carry no `lang="hi"`. Add it to the
  `hooded-cat-hindi-reel` card and any Hindi strings so screen readers switch voice.

---

---

## Phase 5 — Verification pass ✅ DONE

Measured rather than assumed. Everything below is from the live production build
through CDP, not inspection.

### Page weight

| | Before Phase 5 | After |
| --- | --- | --- |
| Cold load (above the fold) | 3.47 MB / 20 requests | **0.77 MB** / 20 requests |
| └ of which media | 3.16 MB | 395 KB |
| Full scroll (every reel) | 16.77 MB | **14.07 MB** |

The hero was pulling three full-length reels (3.16 MB) just to loop behind the
headline. It now uses purpose-made clips: 6 seconds, silent, 432×768, CRF 33 —
400 KB for all three, in `public/reels/hero/`. `Reel` gained an optional `src`
prop; the dialog still plays the full-length file.

For reference, `public/reels/` was 63 MB when this started.

### Paint metrics (local, desktop)

`FCP 304–400ms · DCL 87–445ms · load 386–506ms · CLS 0`

CLS of exactly 0 across every run — worth keeping an eye on after any change to
the hero, since that is where layout shift usually creeps in.

### Contrast

Every text style measured against its real painted background. Lowest genuine
ratio is **6.12:1** (`.legal`, `.footnote`, `.liverow small`) against a 4.5
requirement. Body copy sits at 7.9–10.6, headings and list text at 15.5.

One scare was a measurement artifact: `.cta p` reported 1.59:1 because the band's
background is a gradient with no solid `background-color` to sample, so the probe
walked up to the dark page background. Actual: `rgb(58,55,47)` on `rgb(246,243,234)`
≈ **10.7:1**.

`.footnote` and `.liverow small` were still 9.5px, under the 10px floor set in
Step 6 — both raised to 10.5px. `.print` stays at 9px: it is a device label inside
a bezel, and growing it pushes it into the artwork.

### Keyboard

56 focusable elements. Tab order: skip link → announcement → logo → nav → CTAs →
skill cards. Every single one shows a `3px solid` focus ring. No traps, no
positive `tabindex`.

Note that `scroll-behavior: smooth` also animates focus-driven scrolling, so
tabbing to an off-screen card glides rather than jumps. Correct, just unhurried.

### Accessible names (confirms Step 8)

Read from the real AX tree, not `textContent`:

> "2.5D STICKMAN SHORTS Stick figures act out your story in a 3D Blender world.
> BEST FOR Story-driven Shorts and what-would-happen ideas"

The bezel chrome ("Reel 01 ● Loop", "Style preview") and the `/command` pill are
correctly excluded. Heading outline is clean: h1 → h2 → h3 (group) → h4 (card).
`<video lang="hi">` present on exactly one reel.

### Viewports

No horizontal overflow at **390 / 768 / 1024 / 1440 / 1920** —
`documentElement.scrollWidth === innerWidth` at every width.

### Not covered

- Real hardware. Everything here is headless Chromium on Windows; touch, iOS
  Safari video autoplay and actual scroll feel still need a phone.
- Lighthouse proper (no throttled CPU/network profile applied).
- `LCP` never reported — the hero's largest element is a video, which does not
  always register as an LCP candidate.

## Done checklist

- [ ] Every CTA reaches a real destination
- [x] `public/reels/` 63 MB → 12.6 MB; cold load 0.77 MB, full scroll 14.07 MB
- [x] A reel is visible above the fold on desktop and phone
- [ ] Link preview renders an image on X and LinkedIn
- [x] Body copy is not set in Michroma; nothing below 10px except `.print`
- [x] `prefers-reduced-motion` stops the video, not just the CSS
- [x] `npx next build` clean
