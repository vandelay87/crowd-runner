# Art styles, tools and assets

Research for [issue 3](https://github.com/vandelay87/crowd-runner/issues/3), checked 28 December 2026. "Judgement" marks an opinion or inference. Nothing here was measured on a real phone.

## Summary

- **Prototype three looks:** toy-like low-poly 3D (sushi), pixel-art silhouettes with glowing lights (night parade), and 3D models rendered into 2D sprites (either theme, and the most 90s).
- **Start with low-poly sushi.** It has the best free assets and the camera angle comes free.
- **Libraries:** Three.js for 3D, PixiJS for 2D. Both have documented ways to draw many copies cheaply. Use React for the title screen and score, not for moving units.
- **Hundreds of units looks realistic on a phone**, but that is a judgement until tested.
- **Folklore art is the asset gap.** I found no free set that suits this camera.

## 1. Styles compared

These ratings are judgements.

| Style | Difficulty for a beginner | Looks good when simple? | Fit with a camera behind the swarm |
|---|---|---|---|
| **Low-poly 3D**: models with few flat faces | Medium: a 3D tool to learn, but simple shapes go far | Yes, if colour and light are controlled | Best: depth, overlap and scale are automatic |
| **Pixel art**: small images placed pixel by pixel | Easy to start, slow to animate well | Yes, at small sizes with few colours | Fair: you draw back and front views and fake the depth |
| **Pre-rendered sprites**: 3D models saved as 2D images | Medium: 3D basics plus an export step | Yes, and it feels 90s | Good: render from the game's exact angle |
| **Flat silhouettes**: solid shapes, few details | Easiest | Yes, but needs strong shapes and glow | Good at night; units can merge into one mass |

Two points matter most here:

- **Units will be tiny.** Pixel artist Derek Yu notes that [at small sizes colour defines a character more than outlines do](https://www.derekyu.com/makegames/pixelart.html). Detail is mostly wasted effort.
- **The swarm is seen from behind and enemies from the front.** Many ready-made sprites are side views, so they will not fit. Sushi avoids this, because a piece of sushi reads from most angles (judgement).

## 2. Rendering hundreds of units on a phone

### What it takes

A **draw call** is one instruction from the game to the graphics chip. Many small ones are slow, so the aim is to draw many units with one call.

- MDN advises [batching: 1,000 sprites should ideally be one call](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). It also recommends a **texture atlas**, which is one image holding many sprites.
- The React Three Fiber docs suggest [at most 1,000 draw calls, ideally a few hundred or fewer](https://r3f.docs.pmnd.rs/advanced/scaling-performance).
- If the phone struggles, MDN suggests [drawing at a lower resolution and scaling up](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). That suits a retro look.

A plausible busy moment is 300 swarm units, 150 enemies and 400 shots: about 850 objects. With batching, that is a handful of draw calls. More likely trouble spots (judgement) are large overlapping glows, full-screen effects, detailed models and slow collision code.

### Libraries

Versions come from npm and GitHub on the research date.

| Option | What the docs say | Verdict |
|---|---|---|
| **Three.js** 0.188 | [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) draws many copies of one shape, each with its own position and colour, using fewer draw calls | **Choose for 3D** |
| **PixiJS** 8.24 | [ParticleContainer](https://pixijs.com/8.x/guides/components/scene-objects/particle-container) claims hundreds of thousands of particles, but its API is marked experimental. Normal sprites [batch across up to 16 textures](https://pixijs.com/8.x/guides/concepts/performance-tips), depending on hardware | **Choose for 2D** |
| **Phaser** 4.3 | [SpriteGPULayer](https://phaser.io/oss/docs/phaser/concepts/gameobjects/sprite-gpu-layer) claims a million sprites, but frequent edits across the layer "cost a lot" | Fine for 2D. That feature suits scenery better than units that change constantly |
| **Godot** 4.8 | Web export [uses WebGL 2 only, warns of Safari issues, and has no C# support](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html). [MultiMesh](https://docs.godotengine.org/en/stable/tutorials/performance/using_multimesh.html) draws many copies at once | Usable, but Safari matters for phones and it leaves TypeScript behind |

Practical notes:

- **PixiJS:** start with ordinary sprites from one atlas, and move to ParticleContainer only if tests demand it. Its particles have [no children, events or filters](https://pixijs.com/8.x/guides/components/scene-objects/particle-container) and [must share one texture source](https://github.com/pixijs/pixijs/blob/v8.24.0/src/scene/particle-container/shared/ParticleContainer.ts).
- **Three.js:** InstancedMesh repeats one shape. Its docs describe no **skeletal animation** (bending a model with bones), which belongs to [SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html). So animate units in code: hop, tilt, squash. That is also easier.
- **React:** React Three Fiber's docs say [not to set React state every frame](https://r3f.docs.pmnd.rs/advanced/pitfalls). Keep the game loop in plain TypeScript.

### Test before committing

Run 300 units, 150 enemies and 400 shots for three minutes on a mid-range Android phone and an iPhone. Record frame time, and watch for slowdown as the phone heats up. I found no trustworthy published measurement for this case.

## 3. Tools and learning

| Tool | Cost | Use |
|---|---|---|
| [Blockbench](https://www.blockbench.net/) | Free, open source | **Easiest 3D start.** Low-poly modelling, painting and animation |
| Blender | Free, open source | More powerful, steeper to learn; needed for pre-rendered sprites |
| [Pixelorama](https://pixelorama.org/) | Free, [MIT licence](https://github.com/Orama-Interactive/Pixelorama) | **Free pixel-art pick.** Animation, sprite sheet export, desktop and web versions |
| [Piskel](https://github.com/piskelapp/piskel) | Free, Apache 2.0 | Simpler pixel-art editor |
| [Aseprite](https://www.aseprite.org/) | [$19.99](https://dacap.itch.io/aseprite), free trial | Polished pixel-art tool. Not needed to start |

**Learning, in a sensible order**

1. [Lospec: where to start](https://lospec.com/pixel-art-where-to-start). It suggests borrowing a ready-made palette, so you can skip choosing colours.
2. [Derek Yu's pixel art tutorial](https://www.derekyu.com/makegames/pixelart.html): one sprite from outline to shading.
3. [Pedro Medeiros (Saint11)](https://saint11.art/blog/pixel-art-tutorials/): about 90 free bite-sized lessons, including smoke, explosions and silhouettes.
4. [Slynyrd on colour palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes): useful for 3D as well.
5. For Blender, look for the Fundamentals course on [Blender Studio](https://studio.blender.org/training/). The site blocked my reader, so check which lessons are free.

## 4. Free assets and licences

**CC0** means the author gives up their rights: use it for anything, with no credit required. **CC BY** requires credit. "Free" alone is not a licence.

### Sushi: well covered

| Asset | Licence | Notes |
|---|---|---|
| [Quaternius Sushi Restaurant Kit](https://quaternius.com/packs/sushirestaurantkit.html) | CC0 on the author's site | 108 models: food, animated characters, interiors. Includes glTF, the usual web 3D format |
| [Karsiori sushi pack](https://karsiori.itch.io/free-pixel-art-sushi-pack) | CC0 | 20 pixel-art items: rolls, nigiri, trays, bowls. Sizes vary |
| [Kenney Food Kit](https://kenney-assets.itch.io/food-kit) | CC0 | Over 200 3D food models. The page does not mention sushi |

The Quaternius kit's [Sketchfab copy](https://sketchfab.com/3d-models/sushi-restaurant-kit-100-models-19605b53f8fe45bcbe167fab1bac43ed) is labelled CC BY, so download from the author's site and keep a note of the licence. That copy lists 116,900 triangles, or roughly 1,100 per model. Simplify any model used hundreds of times; under about 300 triangles is a sensible first target (judgement).

### Japanese folklore: thin

| Asset | Licence | Notes |
|---|---|---|
| [Kyōsai, *Night Procession of Goblins*](https://www.artic.edu/artworks/20624/night-procession-of-goblins-hyakki-yagyo-no-zu), c. 1865 | Marked public domain in the [museum's data](https://api.artic.edu/api/v1/artworks/20624?fields=title,is_public_domain) | A real night parade scroll. Excellent reference |
| [Kyōsai, *Pictures of One Hundred Demons*](https://www.metmuseum.org/art/collection/search/78669), 1890 | Marked public domain in the [Met's data](https://collectionapi.metmuseum.org/public/collection/v1/objects/78669) | Over 30 images. A ready library of monster shapes |
| [Quaternius Ultimate Monsters](https://quaternius.com/packs/ultimatemonsters.html) | CC0 | 50 animated 3D monsters. Not Japanese; good stand-ins |
| [Japanese Folklore Creatures](https://bubblevski.itch.io/japanese-folklore-creatures-pack) | Commercial use allowed, no redistribution | From $5, 32x32 pixels. Check the viewing angle in the previews |
| [Free Yokai Sprite Sheets](https://free-game-assets.itch.io/free-yokai-pixel-sprite-sheets) | Not stated on the page | Three side-view characters. **Avoid**: wrong angle, unclear terms |

**This repo is public.** Committing asset files that ban redistribution could break their terms (judgement), so prefer CC0.

### 90s arcade lettering

[DotGothic16](https://github.com/fontworks-fonts/DotGothic16) is a Japanese pixel font under the SIL Open Font License, which allows use in games.

I found no free asset pack that delivers a "90s Japanese arcade" look by itself. That mood comes from choices: saturated colour, chunky lettering, big score numbers and loud hit effects (judgement).

## 5. What makes simple graphics look good

Simple looks deliberate when every part follows the same few rules. It looks basic when parts disagree. Points without a link are judgement.

- **Palette (the fixed set of colours).** Use one, shared by everything. Derek Yu works with [32 colours and says 16 is also common](https://www.derekyu.com/makegames/pixelart.html). Across a **ramp** (one colour from dark to light), [shift the hue slightly, and avoid high saturation with high brightness](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes).
- **Colour as information.** Keep the background dull and dark. Give your swarm, enemies, gates and shots one bright colour family each. Use shape or symbols too, for colour-blind players.
- **Light.** Pick [one light direction](https://www.derekyu.com/makegames/pixelart.html) and stick to it. A soft dark blob under each unit anchors it to the ground at almost no cost.
- **Outlines.** They separate a unit from a busy background, but turn hundreds of tiny units into black noise. Outline the swarm as a group, or only large enemies and gates.
- **Silhouette.** Fill a unit in solid black. If you cannot tell what it is, change the shape before adding detail.
- **Motion.** Hop, lean when steering, squash on landing. Give each unit a slightly different timing so the swarm looks alive.
- **Effects.** "Juice" means exaggerated feedback: flashes, particles, small shakes, popping numbers. The free talk [Juice It or Lose It](https://gdcvault.com/play/1016487/Juice-It-or-Lose) demonstrates it. Limit how many effects play at once, so threats stay readable.

A quick check: shrink a screenshot to thumbnail size and turn it grey. You should still find the swarm, the threat and the gate.

## 6. Styles worth prototyping

Build the same ten-second scene each time: a swarm, one gate, a group of enemies, and shots. Use a different look, then compare them on a phone.

### A. Toy sushi, low-poly 3D (try first)

Glossy, chunky sushi on a conveyor belt, under bright restaurant light.

- **Library:** Three.js, with one InstancedMesh per unit type.
- **Look:** [MeshToonMaterial](https://threejs.org/docs/pages/MeshToonMaterial.html), which shades in flat bands like a cartoon; blob shadows; one main light.
- **Tools:** Blockbench for new shapes, Blender for simplifying downloaded ones.
- **Assets:** Quaternius Sushi Restaurant Kit.
- **Why:** quickest route to something attractive, and depth is automatic.
- **Risk:** it can look like a generic mobile game. A strict palette and arcade lettering help.

### B. Lantern-lit night parade, pixel silhouettes

Near-black monsters with bright eyes and lanterns, on deep blue and purple.

- **Library:** PixiJS, with one atlas. Shrink sprites as they get further away to fake depth.
- **Look:** units of about 16 to 24 pixels, 16 colours, two to four animation frames. Paint the glow into the sprites, because PixiJS warns that [filters are expensive](https://pixijs.com/8.x/guides/concepts/performance-tips).
- **Tools:** Pixelorama and a Lospec palette.
- **Assets:** draw your own, using the Kyōsai scrolls as reference.
- **Why:** the most distinctive option, and silhouettes hide a beginner's weak spots.
- **Risk:** dark units on a dark ground. Test readability outdoors in daylight.

### C. Pre-rendered arcade sprites, either theme

3D models rendered into small images with few colours, like some mid-90s games.

- **Library:** PixiJS, as in B.
- **Tools:** Blender to render each model from the game's camera angle, then Pixelorama to reduce colours and tidy up.
- **Assets:** the Quaternius sushi kit, or Ultimate Monsters as stand-ins.
- **Why:** the strongest 90s feel without drawing every frame, and it can reuse A's models.
- **Risk:** every change means exporting again. Do this third, and only if A looks too modern.
- **Shortcut:** try Three.js's [RenderPixelatedPass](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/postprocessing/RenderPixelatedPass.js) on A first. It pixelates the live 3D scene, though its phone cost is untested.

**The choice this sets up:** if A wins, use Three.js. If B or C wins, use PixiJS. Choose the look before the library.

## Not verified

- Any frame rate on a real phone, including whether 850 objects run smoothly.
- The performance claims by PixiJS, Phaser and Godot, which are their own.
- The contents of the asset packs. I read the pages but did not download the files.
- Kenney's own site and the Art Institute's web pages, which blocked my reader. I used Kenney's itch.io page and the museum's data service instead.
- Japan's National Diet Library, a likely source of more folklore scrolls, which I could not reach.
