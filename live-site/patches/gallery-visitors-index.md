# Gallery fixes for visitors: edits to `public/index.html`

1. Load the new gallery script: `import('/hq-gallery.js?v=6')` becomes `import('/hq-gallery.js?v=7')`.
2. Keep room for the Google button before it arrives, so "Enter the gallery" and "Skip" stay put while someone is about to press them. Add after the `.gbtn-wrap:not(:empty)+#gOr{display:flex}` rule:
   ```css
   .gbtn-wrap:empty{min-height:64px}
   ```

Upload `hq-gallery.js`, `hq-christmas.js` and the new `hq-twinkle.js` together: the gallery asks for `hq-christmas.js?v=4` and `hq-twinkle.js?v=1`.

`hq-gallery.js` in this branch is the live `?v=6` file plus these changes, the product rooms and the lighter phone settings, so it can be uploaded whole. The "3D studio" button is already gone from the live file and is gone here too.

Published 2026-12-25 from commit db09aac: the three scripts and edit 1. Edit 2 was left out: the live page already hides the empty Google button with `.gbtn-wrap:empty{display:none}`, so it would do nothing as written. Backups on the server: `index.html`, `hq-gallery.js`, `hq-christmas.js` with `.backup-2026-12-25-sky`.
