# Towhid Aslam • Local portfolio starter

Open this entire folder in the Antigravity desktop app or VS Code. Use the same folder in both apps, with one agent writing at a time. Keep this folder separate from your current GitHub checkout until the design is ready.

## About and Connect publication

- In `portfolio.js`, `navigate()` routes through the closed workspace, About and Connect in physical order. It waits for the existing Films camera and lid transitions before raising About. New destinations take over from the current position. Only the requested destination changes history.
- About rises from below. `positionConnect()` translates the final scroll interval into a horizontal slide above About. Paper edges live in `style.css`. Direct loads and reduced motion go straight to the requested panel.

## Experimental laptop view for Films

- The desk laptop and Films tab both open `#films`. Home and Films share a sticky workspace with two scroll positions. Home or Escape reverses the camera. When media is expanded, the first Escape closes the media.
- `portfolio.js` mounts the original Films panel once in the lid. The gallery keeps its horizontal position and uses its two-row layout on very wide displays. About and Connect retain their own panels.
- `workspace.config.js` sets the hinge and timing. `workspace.js` frames the hinge with the existing focus controller. `workspace.css` handles the lid, keyboard, bezel and gallery reveal. Portrait screens adapt the lid to the viewport during the zoom. Direct Films links and reduced motion open in the focused position.

## Stage 4 single-viewport sections and Films gallery

- Films, About and Connect fit one viewport each. Stage 3 still handles navigation between panels.
- `gallery()` in `portfolio.js` combines existing projects, fragments and photographs. It skips repeated stills and uses the local hero video for the reel shot. Local videos and images supply their own dimensions. YouTube embeds default to 16:9 unless the item sets `videoRatio`.
- Wheel, trackpad and touch browse Films horizontally. A tile opens in place. Escape or the close button restores the strip. Leaving Films stops playback.

## Stage 3 layered scrolling and navigation

The frontend files are at the root of this checkout. Earlier starter instructions referring to a site/ subdirectory or separate collection pages are historical.

- `index.html` owns the left rail, one main landmark with four sections and a shared media dialog. Use `#home`, `#films`, `#about` or `#connect`. Empty and unknown hashes resolve to Home.
- `portfolio.js` mounts all four sections once. The panel IDs use a `panel-` prefix so native fragment jumps cannot race the transition. Rail clicks push history entries. Direct links and history traversal use `route()`. Manual scrolling updates the current hash at the viewport midpoint without adding history entries.
- In `style.css`, later sticky sections cover earlier ones in document order. `measureSections()` tracks full heights with a ResizeObserver so long sections pin only after the last content reaches the viewport. Keep the main container free of nested scrollbars.
- `navigate()` moves the live panels for rail clicks and history changes. The rail remains available for another selection. Reduced motion uses normal scrolling and immediate navigation. `changeSection()` coordinates the active rail tab, title and playback.
- `workspace.js` owns one focus controller, clock and monitor. Deactivation cancels the introduction and pending focus, releases the rail and silences playback. Returning restores the wide view and muted reel. The session cover is eligible only on an initial Home load. The intro name uses the existing sans-serif fallback when Trobosh is unavailable locally.
- `projects.html`, `about.html` and `connect.html` redirect to the matching hash. Legacy film links still use `project.html?id=N`. The detail page shares the rail and links back to `index.html#films`.

## Preview on your Mac

For a quick look, open index.html in your browser. To check videos and page navigation over HTTP, run this from a terminal in the extracted folder.

    python3 -m http.server 8000 --bind 127.0.0.1

Visit http://127.0.0.1:8000/ and refresh after changes. Stop the server with Control+C. Internet access is needed for YouTube and the original Render reel. The local stills, fonts and example montages are included.

## Save the starting point

The original ZIP is a backup. For local Git history, run these commands once inside the extracted folder if you have Git configured.

    git init
    git add site AGENTS.md START-HERE.md .gitignore
    git commit -m "Keep original portfolio demo"

This creates local history without a remote. After each approved visual pass, review git diff, then commit the intended edits. Keep private footage outside this folder. The media worksheet is ignored by Git.

## First prompt for Antigravity

Replace the bracketed lines with your own changes. Attach one screenshot of the area only if it helps.

> Read AGENTS.md. Edit the existing homepage in site/ only. Keep the exact design everywhere else. Work on these changes together.
>
> 1. [What should move, disappear or change?]
> 2. [What interaction should feel different?]
> 3. [What should be different on mobile?]
>
> Keep the current sample assets and data structure. Check 1440 × 900 and 390 × 844, including shuffle, grid, dragging on desktop and tapping on phones. Apply the edits locally. Give me a short summary and flag anything you couldn't test.

## Two-day sequence

1. Day one morning — settle the homepage and navigation. Pick a real wide shot, vertical clip and still now so you can test crops early.
2. Day one afternoon — style the Projects gallery, one film detail page, Photography and About. Try the real examples in a local copy. Fill media-plan.csv while the agent works. Reserve a first pass on Fragments for layout only.
3. Day two morning — use Codex for data, links and playback. Wire one film, one clip and one photo end to end before filling the collection.
4. Day two afternoon — finish Fragments with the actual clips, add selected notes and test mobile. Verify the old project links and the reel before a separate release.

## Integration prompt for Codex

> Read AGENTS.md and preserve the approved UI. Move the catalog values into one plain site/content.js loaded before portfolio.js on every page. Keep the site buildless. Give each item a stable slug separate from its cover filename, with optional poster, preview, full video or external link, note and parent project. Preserve the current numeric project links. Read the legacy IDs in media-plan.csv and support those links too. Update the homepage selections, shuffle, collections and viewer to use that catalog. Keep previews muted and load full media only on demand. Hide missing optional fields and provide an external link if embedding fails. Test with one approved film, one fragment and one photo. No visual redesign, deployment or GitHub push.

## Media and release

Keep original footage and client masters on your drives. Keep web-sized stills and posters in site/media. For the first pass, use a few small muted MP4 previews locally. Full films can use approved YouTube links. For social-only work, use your own approved cover and link to the original post when an embed is unreliable. Only move clips to a separate media host when you have a reason, such as frequent changes or large transfers.

The worksheet is a planning file. Editing it does not change the website yet. The five YouTube IDs and legacy IDs come from the original portfolio. Verify titles, credits, availability and permission before launch. The original site uses unusual IDs for two titles, so match by video ID before changing links.

In this checkout the frontend sits beside this file. Keep project notes and private files out of any deployment. The demo includes generated artwork, sample notes, sample montages and draft bio copy. Remove or replace them before public use. Replace the old Render reel URL with a durable source before switching the old site over. Check direct links, navigation, keyboard controls, playback while signed out, and whether to keep the noindex tag. Integrate through a branch of the existing repository once ready. Keep this starter's local Git history separate.

## Recent changes

- **Cinematic homepage introductory cover** — Added a session-scoped (`sessionStorage` `ws_intro_seen`) transparent overlay directly above the live stationary workspace using a vertical-gradient-masked `backdrop-filter` blur + subtle SVG film grain layer (`.ws-intro-veil`) and a separate sharp text layer (`.ws-intro-content`: `Portfolio` in `Note`, `TOWHID ASLAM` wired to local `@font-face` `Trobosh`, and `Scroll up, Naile kichu dekha jayna lol`). Dismisses via click, deliberate wheel scroll, upward touch swipe, or focused `Enter`/`Space` with a `1080ms` upward lift of only the intro layers (skipped under reduced motion), keeping `.ws-overlay` `inert` and `.ws-brand` hidden until reveal. Also self-hosted `Allison_400Regular.ttf` in `fonts/` for the wall welcome heading.
  - Files: `index.html`, `workspace.css`, `workspace.js`, `workspace.config.js`, `fonts/Allison_400Regular.ttf`.
- **Final homepage & navigation refinements** — Centered non-clickable `Checkout my films` closer above the center project frame, shifted `Welcome to my workspace` (configured with local `@font-face` for `Moontime`) and right-aligned `This is literally where I work lol` closer to the monitor with tighter spacing. Enabled single-click zoom-to-playback on all three featured project frames (auto-opening the lightbox viewer after zoom while pausing monitor playback and preserving `Escape`/`Back`). Simplified vertical navigation across all pages to `Home`, `Films` (`projects.html`), `About`, and `Connect` (`connect.html`, final white tab with verified links), and removed obsolete `fragments.html` and `photography.html`.
  - Files: `index.html`, `connect.html`, `portfolio.js`, `style.css`, `workspace.config.js`, `workspace.js`, `workspace.css`.
- **Homepage retro-digital focus panels, interaction groups, hover-only objects, wall texts & copy polish** — Upgraded `.ws-focus-hud` to warm off-white retro-digital dialog panels with a muted blue-grey top strip, a single circular hide/restore toggle (without exiting focus), bold condensed Gothic headings (`Anton`), rounded sans-serif body text (`Nunito` / `Varela Round`), subtle scanlines, links, and viewport-safe per-object positioning. Grouped shelf camera/lens/lens cap (`Gear`), both book stacks (`Books` + Letterboxd), and vinyl figure/Pikachu (`Teams`) into single focus targets; added exact authored copy for `Sony FX3 Cinema Line`, `One MacBook`, `Behind the Frame` (GitHub), and `Beyond the Frame` (Instagram). Converted Apple sticker, Prime bottle, and live digital clock to hover-only captions; removed interactivity from the 10 specified decorative objects and added subtle reduced-motion-safe rising steam above the coffee glass. Added `Based in Dhaka` beneath `Towhid Aslam`, image-relative wall texts (`Checkout my films` linking to `projects.html`, `Welcome to my workspace`, `This is literally where I work lol`), and removed em dashes from authored site copy.
  - Files: `index.html`, `about.html`, `fragments.html`, `photography.html`, `project.html`, `projects.html`, `portfolio.js`, `workspace.config.js`, `workspace.js`, `workspace.css`.
- **Reusable cinematic workspace focus system (monitor, project frames & all objects)** — Extended centralized `window.createWorkspaceFocusController` in `workspace.js` across the desk monitor, all 3 featured project frames, and all 28 registered object hotspots, with individually configured `bounds`, `target`, `zoom`, `maxImageScale` (anti-pixelation cap), `offset`, `duration` (`900ms`), `easing`, and `captionPlacement` in `workspace.config.js`. Added a screen-relative post-zoom text HUD (`.ws-focus-hud`, mounted outside `.ws-scene` so typography never scales with the photograph) that fades in after zoom completes with each object's title and optional existing description, and hides before zooming back out via `← Back` or `Escape`. Clicking a project frame now zooms smoothly toward it first and reveals a `View project` action (or clicking the focused frame) to open its existing media viewer; monitor push-in keeps uninterrupted playback and in-bezel controls with `showCaption: false`.
  - Files: `workspace.config.js`, `workspace.js`, `workspace.css`.
- **Workspace edge extensions, unified vertical navigation, organic object glows, and translucent viewer** — Refined the `assets/workspace/workspace.webp` (`1920 × 1080`) stage and site-wide UI:
  - **Seamless edge extensions**: Added a 9-slice image-derived `<canvas>` backdrop (`.ws-edge-canvas`) behind `.ws-stage` that eliminates black side/top/bottom margins across wide (`1920×920`), standard (`1920×1080`, `1280×720`), tall (`1440×900`), and mobile (`390×844`) viewports while keeping the central `16:9` photograph and all `[0..1]` overlays unstretched and locked in alignment.
  - **Site-wide vertical navigation & magazine-fold tab**: Applied the shared left-sided vertical navigation strip across all pages (`Home`, `Projects`, `Project`, `Fragments`, `Photography`, `About`, `Contact`), replacing the old horizontal header, and added a restrained left-spine magazine-page-fold animation (`railPageFold`) confined strictly to the active tab strip.
  - **Configurable shape-following glows & project-ID frames**: Removed all rectangular hover/active hotspot borders and added individually configurable blurred silhouette glows (`glow: false | { polygon, radius, inset, blur, opacity, color }`) while preserving `:focus-visible` keyboard focus. Linked the three wall frames to actual project IDs (`our-little-forever`, `bibhishika`, `little-bangla`) with project-derived replaceable thumbnails so clicking a frame selects its project and immediately opens its media overview in the lightbox.
  - **Translucent blurred media viewer**: Updated `<dialog>` to a `78%` translucent dark overlay with `10px` backdrop blur so the workspace remains faintly visible underneath sharp foreground media, while pausing/muting the desk monitor during lightbox playback and restoring workspace state on close.
  - Files: `workspace.config.js`, `workspace.js`, `workspace.css`, `portfolio.js`, `style.css`, `responsive.css`, `index.html`.
- **Homepage media viewer (lightbox)** — Reuses the dark fullscreen `<dialog>` viewer for homepage photos, local MP4 clips, direct video sources, and embeddable YouTube items instead of navigating away. Supports an optional `description` field (falling back to existing `note` values), shown on the right on desktop and below media on mobile (left blank when absent, with no placeholder text/heading). Preserves original aspect ratios without cropping, stops `<video>`/`<iframe>` playback on close or item switch, and preserves homepage state on close.
  - Files: `portfolio.js` (`stopPlayback()`, `show()`, `canvas()`), `style.css` (`.viewerBody`, `.screen`, `.viewerNote`), `responsive.css` (mobile `.viewerBody`/`.viewerNote` overrides).
