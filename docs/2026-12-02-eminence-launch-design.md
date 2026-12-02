# Eminence — launch-list website (Drop 001)

## Intent and why

Pau is starting a clothing brand, **Eminence**. The first product is one T-shirt carrying the
artwork in `public/art/eminence-print.webp`: a high-contrast, photocopy/screen-print style portrait
(face in a beanie, mouth open) with "Eminence" in a worn script running up the side. It is 2000 × 1125 px,
two colours: near-black `#131313` and off-white `#D7D6CD`.

The website's single job is to **build anticipation and collect emails for the launch** ("join the
list"). Nothing is sold yet. Success: a visitor feels the brand's attitude in a few seconds, sees
the T-shirt as a real, wearable object, and leaves their email.

It reuses the *techniques* of LP Spain Hub
(`Desktop/Pau/casual/2026-12-lp-spain-hub/docs/STYLE-GUIDE.md`): one 3D hero object, scroll-driven
pinned/scrubbed sections, a loader, mask-reveal headlines and reduced-motion and phone handling.
It does **not** reuse LP's look. The look comes from the artwork.

## Goals

- One long page, scroll-driven, with **a real 3D T-shirt** wearing the print as the hero object, present
  throughout.
- A clear, frictionless **email sign-up** to a Mailchimp audience, styled like the site (no
  redirect, no popup).
- A raw, underground, music-artwork mood that is unmistakably the same world as the print.

## Non-goals

- No shop, cart, prices or payments. No size picker.
- No CMS or backend of our own.
- No other products yet (the structure should allow Drop 002 later, but we don't build it).

## Anti-goals (would be a failure even if it works)

- Looking like a generic e-commerce template or a "tech startup" landing page.
- A plastic-looking, obviously CG T-shirt: the fabric must read as cotton (soft folds, no gloss).
- A form that sends people to a Mailchimp page or shows Mailchimp's default styling.
- Heavy, laggy scrolling on phones. Most visitors will come from Instagram on a phone.

## Constraints

- Folder `Desktop/Pau/casual/2026-12-eminence/`; casual-folder rules (2–3 line README, simplest thing
  that works). Git and GitHub Pages like LP-SP (Vite `base` set to the repo name).
- Same stack as LP Spain: **Vite + Three.js + GSAP ScrollTrigger + Lenis**, plain JS, Vitest.
- **Phone-first.** Test at 375 × 812 as a primary size, not an afterthought.
- Static hosting only, so the email goes straight from the browser to Mailchimp.
- The 3D T-shirt model must be **free with a licence that allows use on a public website**
  (CC0 preferred, CC-BY acceptable with credit). **Ask Pau before downloading** (filename, source,
  size, licence).

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | **Free ready-made 3D T-shirt model (.glb) with the print painted on its chest** | Most realistic (real folds and fabric shading). Depends on finding a good free model; one download |
| B | Stylised T-shirt built in code (extruded shape) | Nothing to download, but reads as a graphic object, not fabric |
| C | Photos and mockups with 2D scroll effects | Lightest and editorial, but there are no T-shirt photos yet, and it drops the 3D experience |

Pau picked **A**: the print has to look like a real printed shirt to sell the brand.

**Email:** a newsletter tool (Pau's choice) rather than a form service or a Google Form, so the whole
list can be emailed on launch day. **Mailchimp** (free up to 500 contacts) is my call, because it
accepts submissions from a fully custom form on our page (the JSONP `post-json` endpoint). Pau
creates the account; the builder wires the form to it.

## Look and feel (from the artwork)

- **Colours:** ink `#131313` (backgrounds), bone `#D7D6CD` (text, print, lines). An optional third
  accent may be used *only* if it comes from the T-shirt colour (e.g. if the shirt is black, everything
  stays two-tone). No other colours.
- **Texture:** film grain over everything (very light CSS/SVG noise, the "human texture" trend), and a
  print/photocopy feel. Edges can be slightly rough, but body text stays crisp and legible.
- **Typography:**
  - display: a condensed, heavy grotesque, uppercase, tight tracking (free Google Font, e.g.
    "Anton" or "Bebas Neue"; the builder picks and states which);
  - body: a plain mono or sans at small sizes;
  - the "Eminence" script is **the artwork's own lettering**, used as an image, never re-typed in a font.
- **Motion:** slow, heavy and deliberate (camera crane moves, `power2.inOut`). No bouncy or playful easing.
  Ambient: the T-shirt sways very slightly, as if hanging.

## Scroll story (proposal, about 5 sections)

| # | Section | What happens |
|---|---|---|
| 1 | **Intro** | Black screen, grain. The "Eminence" script fades or draws in; the T-shirt emerges from the dark, slowly turning |
| 2 | **The print** | The camera closes in on the chest: the print fills the frame, with a short line about the artwork |
| 3 | **The garment** | It pulls back and turns the shirt (back, side, sleeve) with fabric details. Copy: a few words (to be written), e.g. "Heavyweight cotton. Screen printed." Only facts Pau confirms |
| 4 | **Drop 001** | The shirt hangs front-on, centred. "DROP 001 — COMING SOON" |
| 5 | **Join the list** | Email field and button ("GET ON THE LIST"), clear success and error states, Instagram link, small print about privacy |

## Decided by Pau

- Brand name **Eminence**; first product one T-shirt with this artwork.
- Website goal: **join the launch list**.
- Email: **newsletter tool** (Mailchimp, as above).
- Hero object: **real 3D model** (approach A).

## The garment (decided by Pau)

- **Black T-shirt** (changed from white by Pau on 2026-12-02), **oversized / boxy fit** (wide body, dropped shoulders, heavyweight look). Look for a
  free model with this silhouette.
- **Print: big on the front** (oversized, across chest and belly). The **back is plain**.
- **What gets printed: the "no-box negative"** (Pau's choice after seeing both previews). The
  artwork's *light* marks (face, beanie, script) are printed in ink black `#131313` on the white
  fabric; its black background is **not** printed, so there is no rectangle. The image reads as a
  negative of the artwork. The empty left third is cropped away. Preview: `docs/previews/print-on-white.png`.
- On the dark page the white shirt is the brightest thing on screen; no rim light or accent colour is
  needed. Section 3 shows the plain back and sleeves as fabric detail.

## Settled during the design review (my calls)

- **Script on its own (section 1):** cut out of the artwork itself (the region with the script),
  with the small overlap with the beanie masked by hand. It appears with a wipe or fade, so no
  vector "draw-in" is needed.
- **Mailchimp form:** includes a GDPR consent checkbox (EU audience). Mailchimp's default double
  opt-in stays on, so the success message reads "Check your inbox to confirm." Pau creates the account
  and audience when the form is wired; until then the form runs in a clearly marked demo mode.
- **Launch date:** open-ended "Coming soon" unless Pau gives a date. **Repo:** `eminence` (Vite
  `base: '/eminence/'`). **Instagram:** link added when Pau provides the handle.

## Left to the builder

- Exact fonts within the stated style, the grain implementation, and easing and timing values.
- Camera moves per section, and how the print is applied to the model (texture, decal or UV region).
- Copy wording, except for facts about the garment, which need Pau's confirmation.
