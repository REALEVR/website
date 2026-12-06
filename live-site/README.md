# Live realevr.com: 3D office realism layer

The live realevr.com is a Node app on the Asura hosting account (`/home/realevr/realevr-node-app`, started by `app.js`, page in `public/index.html`). Those files are not in Git yet; this folder holds the new pieces for it.

## What `hq-realism.js` adds to the 3D office

- Filmic, physically based lighting with soft studio reflections (image-based lighting)
- Real-world surface detail made in code: plaster walls, lacquered timber floor with clear-coat, brushed metal, fabric weave, clean glass
- Soft shadows from the window sun that follow the visitor down the floor
- Lens effects: ambient occlusion, auto-focus depth of field, gentle bloom, film grade (warm highlights, cool shadows, vignette, grain, slight edge fringing)
- Motion: dust drifting in the sunlight, light shafts that breathe, plants moving in the breeze, a gimbal-smooth camera float, a push-in and kinetic title animation as each zone is reached
- Phones and small screens get the lighter version (reflections, materials, dust, titles; no post-processing or shadows). Slower laptops step down automatically. Respects "reduce motion".

## The three edits to `public/index.html`

1. Replace the "optional bloom (desktop)" block with:
   ```js
   // ---------------- realism + motion graphics layer (falls back to the plain renderer) ----------------
   let composer=null, FX=null;
   try{ FX = await (await import('/hq-realism.js')).install({ THREE, renderer, scene, camera, lowPower, MAT }); }
   catch(e){ console.warn('HQ realism layer off', e); FX=null; }
   ```
2. In `resize()`: `composer&&composer.setSize(w,h);` becomes `FX&&FX.setSize(w,h);`
3. At the end of `frame()`: `composer ? composer.render() : renderer.render(scene,camera);` becomes `FX ? FX.render(dt) : renderer.render(scene,camera);`

Then upload `hq-realism.js` to `public/`. No server restart is needed: `app.js` reads `index.html` on each request.
