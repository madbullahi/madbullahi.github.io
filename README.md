# madbullahi.github.io

Personal website of **Muhammad Abdullahi, PhD**, Alexander von Humboldt Research Fellow at Goethe University Frankfurt (ecotoxicology, bioremediation and *Daphnia*-based water treatment).

Live at **https://madbullahi.github.io**

## How this site is maintained

- The main version of the site is hosted on Claude: https://claude.ai/artifact/4TKo2VvsTrtr93AnAwqn49. That's where new project-log posts are made and where the weekly update agent adds new publications and news.
- `index.html` in this repository is a copy generated from that page by `scripts/build_site.py`. It is refreshed when the update agent runs, so **don't edit `index.html` by hand**; changes would be overwritten.
- To rebuild manually: save the live page's HTML, then run

  ```bash
  python3 -I scripts/build_site.py saved-live-page.html index.html
  ```

## Humboldt project landing page

- Live at **https://madbullahi.github.io/humboldt/** (also published as a Claude page).
- Built with the `landing-page-design` skill in `.claude/skills/` (from elayadesign/ai-design-skills, MIT). Agreed exceptions to the skill: species names stay in italics, and scientific terms may keep their hyphens.
- **Visual identity matches the main website** (since 2026-10-31): the main site's "clear water" palette, Spectral headings, IBM Plex Sans/Mono, and section labels in a left margin column. This replaced the skill's default look (Manrope, black buttons, gradient headline, icon tiles) after an [Impeccable](https://github.com/pbakaus/impeccable) design review. Keep new sections in this style.
- Source: `scripts/landing/template.html` and `scripts/landing/build.py` (icons from Phosphor, MIT). Rebuild with

  ```bash
  python3 -I scripts/landing/build.py scripts/landing/template.html scripts/landing/icons /tmp/artifact.html humboldt/index.html saved-live-page.html
  ```

- The last argument is the saved main website page; its project log fills the "Latest from the project" section.
- The weekly update agent rebuilds and pushes this page along with `index.html`, and republishes its Claude copy (https://claude.ai/artifact/B2whyJisQqDxvVoQFuNpF2). To change the copy or layout, edit the template and rebuild.
- `404.html` is the site-wide "page not found" page.

## Interactive explainers

- `explainers/daphnia-heart/` is live at **https://madbullahi.github.io/explainers/daphnia-heart/**: a 3D cutaway of a *Daphnia* heart (fill through the ostia, back-to-front squeeze, heart rate following water temperature), made with the [Inkworks](https://github.com/Moh4696/inkworks-skill) skill (MIT; three.js vendored under its own MIT licence). Companion to the "Daphnia, explained" episode 2 reel.
- Plain static files, no build step. The weekly update agent doesn't touch this folder. The model and its words are in `js/mechanisms/heart.js`; the working project (test, recorders, clip plans) is kept outside this repo.
- `explainers/daphnia-filter/` is live at **https://madbullahi.github.io/explainers/daphnia-filter/**: a side-view schematic of *Daphnia* filter feeding (legs beating, water drawn through the combs of legs 3 and 4 on the forward swing and pushed out on the back swing, the catch carried along the food groove to the mouth). Companion to the episode 3 reel. Model in `js/mechanisms/filter.js`.
- `explainers/daphnia-eggs/` is live at **https://madbullahi.github.io/explainers/daphnia-eggs/**: a cutaway of the *Daphnia* resting-egg case (ephippium): two embryos paused mid-development, woken by light and warmth, then the case splits and the young swim out. Companion to the episode 5 reel. Model in `js/mechanisms/eggs.js`.
- Add `?layout=figure` to any of these URLs for the clean card layout.
