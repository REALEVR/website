# Christmas gallery: edits to `public/index.html`

`hq-christmas.js` and the matching lines in `hq-gallery.js` do the work. The home page needs three small edits:

1. Load the new gallery script: `import('/hq-gallery.js?v=3')` becomes `import('/hq-gallery.js?v=6')`.
2. First line inside `function schedule(){` in the Sound block, so the carols replace the usual music while the season is on:
   ```js
   if(window.HQXMAS){ window.HQXMAS.play(ctx,musicBus); next=ctx.currentTime+.2; return; }
   ```
3. After `$('soundBtn').onclick=toggleSound; paintSound();`, so the gallery's music button uses the site's own sound switch:
   ```js
   window.HQSOUND={ get on(){ return Sound.on; }, toggle:toggleSound, duck:d=>Sound.duck(d) };
   ```

It shows from 1 December to 6 January by the visitor's clock. `?xmas=1` or `?xmas=0` forces it on or off.
