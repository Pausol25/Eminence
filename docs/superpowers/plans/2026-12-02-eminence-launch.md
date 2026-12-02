# Eminence Launch Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first, scroll-driven launch page for the clothing brand Eminence. A real 3D white boxy T-shirt wears the black front print, and the page ends in a styled Mailchimp "join the list" form.

**Architecture:** Same skeleton as LP Spain Hub: one fixed Three.js canvas behind pinned, scrubbed HTML sections (GSAP ScrollTrigger + Lenis); one module per section; a shared timeline helper; the refresh reset-and-replay. The T-shirt is a free `.glb` model with cotton-like sheen; the print is projected onto its front with a decal. The form posts to Mailchimp's JSONP endpoint.

**Tech Stack:** Vite, three (GLTFLoader, DecalGeometry), gsap (ScrollTrigger), lenis, vitest + jsdom.

**Spec:** `docs/2026-12-02-eminence-launch-design.md`. Reference implementation for the shared skeleton: `Desktop/Pau/casual/2026-12-lp-spain-hub/` (see its `docs/STYLE-GUIDE.md`, §5, §9 and §10).

## Global Constraints

- Colours: ink `#131313`, bone `#D7D6CD`. No other colours, apart from the white of the shirt fabric itself.
- The "Eminence" script is always the artwork's own lettering (an image), never a font.
- Phone-first: 375 × 812 is a primary test size. Target ≤ 2 ms per frame on desktop.
- Raw / underground / heavy motion (`power2.inOut`, no bouncy easing). Light film grain over everything.
- Garment facts (fabric weight, printing method) appear only if Pau confirms them; otherwise the copy avoids them.
- **Ask Pau before any download** (state filename, source, size and licence). Model licence: CC0 preferred, CC-BY with visible credit acceptable.
- Code, comments and docs in English. Casual-folder rules: 2–3 line README; git in the project folder only.
- Vite `base: '/eminence/'` for builds.

## Review Focus

1. **Model fails to load or loads slowly** (phone network): the loader waits, then the page still works (a 12 s safety timeout, and a flat fallback silhouette instead of an empty scene).
2. **Form edge cases:** an empty or invalid email, an unticked consent box, a double submit, Mailchimp's "already subscribed" response, and network failure. Each gets a clear message and the button never stays stuck.
3. **Decal on a different model:** the print must stay on the front, upright and centred even if the model's scale or orientation differs (normalise the model first).
4. **Reduced motion and phones:** the shirt is readable, the form reachable, and nothing hidden behind a pinned section.
5. **The script cut-out** must not show a hard rectangle or leftover beanie fragments on the dark background.

---

## File Structure

```
index.html            sections 1–5, #loader, #stage canvas, grain overlay
vite.config.js        base '/eminence/'
src/brand.js          INK, BONE, fonts
src/content.js        all copy (headlines, CTA, privacy text, Mailchimp action URL or null = demo)
src/main.js           boot (adapted from LP Spain main.js: Lenis, sections, refresh replay, ?section=N)
src/styles.css
src/lib/math.js       copied from LP Spain (remap, lerp, sectionFromQuery, formatCount) + tests
src/lib/text.js       copied from LP Spain (splitLetters, splitLines) + tests
src/lib/print.js      printAlpha(r,g,b) → 0..255; cropBox(w,h) for the artwork (tested)
src/lib/signup.js     isValidEmail(s); toJsonpUrl(actionUrl, fields, callback) (tested)
src/scene/stage.js    adapted from LP (fog off, ink background, soft studio env + one key light + rim)
src/scene/shirt.js    loadShirt(url) → { group, applyPrint(texture), setSway(on) }
src/scene/printTexture.js  makePrintTexture(img) → CanvasTexture (crop + alpha from printAlpha)
src/sections/timeline.js   copied from LP (sectionTimeline, revealHeading, reducedProgress, pinLength)
src/sections/s1-intro.js … s5-signup.js
src/ui/loader.js, src/ui/signupForm.js
public/art/eminence-print.webp (exists), public/art/eminence-script.webp (cut-out), public/models/shirt.glb
.github/workflows/deploy.yml   copied from LP-SP
```

---

### Task 1: Scaffold the shared skeleton

**Files:** package.json, vite.config.js, index.html, README.md, .claude/launch.json, src/brand.js, src/content.js, src/main.js, src/styles.css, src/lib/math.js, src/lib/text.js, src/sections/timeline.js, src/ui/loader.js, src/scene/stage.js, tests/math.test.js, tests/text.test.js, .gitignore

- [ ] **Step 1:** `npm init`; install `three gsap lenis` and dev `vite vitest jsdom`. Add scripts `dev`, `build`, `test`.
- [ ] **Step 2:** Copy `math.js`, `text.js` and `timeline.js` with their tests from LP Spain. Run `npm test`. Expected: PASS (they're proven code; the copy is the test).
- [ ] **Step 3: stage.js.** Adapt from LP:
  - background INK, fog off;
  - `RoomEnvironment` intensity 0.35, one warm-white key light from the upper left and one cool rim light from behind;
  - keep the per-frame resize, the camera zoom-out for narrow screens, and mouse drift.
- [ ] **Step 4: main.js.** Adapt from LP: Lenis, mounting of the section modules (empty list for now), the refresh reset-and-replay, `?section=N`, and the loader.
- [ ] **Step 5: Grain overlay.** A fixed full-screen `div` with an SVG `feTurbulence` noise background at opacity 0.07, `pointer-events: none`, `mix-blend-mode: overlay`, z-index above the canvas and below the text.
- [ ] **Step 6: Browser check** (`npm run dev`). Expected: an ink background with grain, the loader shown then lifted, and no console errors.

### Task 2: Find, approve and load the T-shirt model

**Files:** src/scene/shirt.js, public/models/shirt.glb

**Interfaces — produces:** `loadShirt(url): Promise<{ group: THREE.Group, frontPoint: Vector3, frontNormal: Vector3, size: Vector3, applyPrint(tex), setSway(on) }>`, normalised to a height of 1 unit, centred, front facing +z.

- [ ] **Step 1: Research.** Find 2–3 free boxy or oversized T-shirt models (Poly Pizza, Sketchfab CC0/CC-BY, Khronos samples). Note for each: URL, licence, triangle count and file size (≤ 5 MB).
- [ ] **Step 2: STOP and ask Pau.** Show the options and wait for an OK before downloading.
- [ ] **Step 3:** Download the chosen model to `public/models/shirt.glb` (and compress it with `gltf-transform` if it's over 3 MB, after asking).
- [ ] **Step 4: Implement `loadShirt`.**
  - Normalise using the model's bounding box.
  - Replace its materials with `MeshPhysicalMaterial({ color: '#f2f2ee', roughness: 0.9, sheen: 1, sheenRoughness: 0.8, sheenColor: '#ffffff' })`. The sheen is what makes it read as cotton rather than plastic.
  - Cast and receive shadows.
  - Find the front of the chest with a raycast from +z at 62% of the height. That gives `frontPoint` and `frontNormal`.
- [ ] **Step 5: Browser check.** The shirt is centred, matte and soft-looking, and readable on ink. Show Pau a screenshot.

### Task 3: The print on the shirt

**Files:** src/lib/print.js, tests/print.test.js, src/scene/printTexture.js, src/scene/shirt.js (applyPrint), public/art/eminence-script.webp

**Interfaces — produces:**
- `printAlpha(r, g, b): number`: ink pixels (luminance < 0.5) give 255, bone pixels 0, with a soft ramp of ±0.06 around the threshold.
- `cropBox(w, h)`: `{ x: round(0.33·w), y: 0, w: w − x, h }`, which drops the empty left third.
- `makePrintTexture(img) → CanvasTexture`: ink-coloured pixels, alpha = printAlpha.

- [ ] **Step 1: Failing tests** in `tests/print.test.js`:
  - `printAlpha(19,19,19)` → 255;
  - `printAlpha(215,214,205)` → 0;
  - `printAlpha(128,128,128)` is strictly between 0 and 255;
  - `cropBox(2000,1125)` → `{x:660,y:0,w:1340,h:1125}`.
- [ ] **Step 2:** Run the tests (FAIL), implement, run again (PASS).
- [ ] **Step 3: `applyPrint`.**
  - Use a `DecalGeometry` at `frontPoint` with orientation from `frontNormal`, sized to 70% of the shirt's width (oversized front print). Its aspect comes from `cropBox`.
  - Material: `MeshPhysicalMaterial({ map, transparent, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4 })`, the print sitting slightly "in" the fabric (no sheen).
- [ ] **Step 4: Script cut-out.** With PIL, crop the script region from the artwork (roughly x 650–1050, y 80–930 of the 2000 × 1125 original). Mask the beanie overlap by hand, make the bone pixels opaque bone and everything else transparent. Save as `public/art/eminence-script.webp`. Check: on an ink background there are no rectangle edges and no beanie fragments (Review Focus 5).
- [ ] **Step 5: Browser check plus screenshot for Pau** (front close-up).

### Task 4: Sections 1–4 (story)

**Files:** src/sections/s1-intro.js … s4-drop.js, index.html, src/styles.css, src/content.js

Same module shape as LP: `{ id, bg, startState, mount(ctx) }` with `timeline({ length })`. The "from" values of each section equal the previous section's end values.

- [ ] **s1 Intro (+=150%, hold, first):**
  - The script image reveals with a `clip-path` wipe from the bottom (0→100%).
  - The shirt rises from y −0.3 and turns from −0.6 to 0.15 rad.
  - A small eyebrow: `DROP 001`.
- [ ] **s2 The print (+=200%):** the camera pushes from distance 3.2 to 1.15 on the print, with a slight tilt. Line: "WORN LOUD." (copy proposal; Pau can change it).
- [ ] **s3 The garment (+=250%):**
  - The camera pulls back and the shirt turns a full 360° (showing the plain back and sleeves).
  - Two short labels appear at the sleeve and hem: "OVERSIZED FIT" and "WHITE / BLACK PRINT". Only facts Pau confirmed.
- [ ] **s4 Drop (+=200%):** the shirt front-on with a slow sway (the ambient loop, off in reduced motion). A huge condensed headline: `DROP 001 — COMING SOON`.
- [ ] **Browser check:**
  - desktop and 375 × 812, every section;
  - scrolling to the end, back to the top, resizing and `?section=N` all land on correct states;
  - screenshots for Pau.

### Task 5: Join the list (Mailchimp form)

**Files:** src/lib/signup.js, tests/signup.test.js, src/ui/signupForm.js, src/sections/s5-signup.js, index.html, src/styles.css

**Interfaces — produces:**
- `isValidEmail(s): boolean`
- `toJsonpUrl(action, fields, cb): string`: turns `…/subscribe/post?u=…&id=…` into `…/subscribe/post-json?u=…&id=…&EMAIL=…&c=cb`, with the fields URL-encoded.

- [ ] **Step 1: Failing tests:**
  - `isValidEmail('a@b.co')` → true;
  - `isValidEmail('a@b')` → false;
  - `isValidEmail(' ')` → false;
  - `toJsonpUrl('https://x.us21.list-manage.com/subscribe/post?u=1&id=2', { EMAIL: 'a+b@c.co' }, 'cb')` → `'https://x.us21.list-manage.com/subscribe/post-json?u=1&id=2&EMAIL=a%2Bb%40c.co&c=cb'`.
- [ ] **Step 2:** Run the tests (FAIL), implement, run again (PASS).
- [ ] **Step 3: `signupForm.js`.**
  - It submits with a JSONP `<script>` and a 10 s timeout.
  - States: idle, sending (button disabled), success ("Check your inbox to confirm."), already subscribed ("You're already on the list."), error (Mailchimp's message cleaned of HTML, or "Something went wrong — try again.").
  - If `content.mailchimpAction` is null, it runs in **demo mode**: a fake success after 800 ms, plus a visible "demo" tag (Review Focus 2).
- [ ] **Step 4: s5 section.**
  - Headline "GET ON THE LIST".
  - The email field, a GDPR consent checkbox ("I agree to receive emails about Eminence drops. Unsubscribe anytime."), and the button.
  - An Instagram link placeholder.
  - The shirt sits small in the background.
- [ ] **Step 5: Browser check.** Every form state in demo mode, keyboard use (Tab and Enter), and the phone layout.

### Task 6: Polish, reduced motion, deploy

- [ ] Reduced motion: no wipe or sway, sections snap. Phones: text panels, the form fully visible.
- [ ] Performance: ≤ 2 ms per frame on desktop at 375 × 812 and 1440 × 900. The model is ≤ 5 MB.
- [ ] Copy the deploy workflow from LP-SP. Add `README.md` (2–3 lines plus the model credit if CC-BY).
- [ ] `git init`, first commit. Pau creates the GitHub repo `eminence`; push; Pau switches on Pages (Source: GitHub Actions) and confirms the visibility.
- [ ] Final whole-project review by a fresh reviewer, with this plan's Review Focus.
