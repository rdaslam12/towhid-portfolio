# Towhid Aslam • Portfolio

## Production release

Released on 25 December 2026 at https://towhidaslam.onrender.com/. Render served the new site after `main` received merge `7b0b72f` from `redesign/portfolio` at `b06c50f`. The URL and hosting configuration were unchanged. Verified all four sections, horizontal browsing, lazy loading, playback isolation and seeking at 1440 and 390 CSS pixels. All 83 catalog and workspace media paths responded. The showreel is silent and some YouTube projects require external playback or access.

The previous production tree is tagged `rollback/pre-redesign-f72d23f`. To roll back immediately from the release notes commit, use a clean branch from updated main. Revert this documentation commit with `git revert --no-commit HEAD`, then run `git revert --no-commit -m 1 7b0b72f`. Verify `git diff --cached --exit-code rollback/pre-redesign-f72d23f`, test the restored site, commit the rollback and merge into main normally. If main has advanced, identify the release notes commit explicitly and review later changes before reverting. Never reset shared history.

For content changes, branch from current main, edit the catalog and web assets below, preview all four sections, and review the staged files. Keep raw footage, local notes and credentials out of the release. Merge tested changes into main and confirm the live catalog and playback after deployment.

## Edit Films and homepage media

The live files sit beside this guide. Edit `data/media.js` in a text editor. It contains a list of records assigned to `window.MEDIA`. Save and reload the page. No build is needed.

- **Add** by duplicating a record inside the brackets, separating records with commas. Give it a unique `id`, a public `title`, an optional `description`, and a `type` of Film, Reel, Shot, Framegrab or Photography. Set `published` to true. Leave out `gallery` for automatic inclusion in Films.
- **Choose a source** with `sourceType` set to `local`, `YouTube` or `external`. Use a relative path, a https://youtu.be/VIDEO_ID link or a public URL in `url`. External entries open directly unless you supply an `embedUrl`. An optional `externalUrl` adds a link beside the close button for hosted alternatives.
- **Prepare media** in `media/catalog/`. Keep masters outside the project. Use web-ready H.264 MP4 files with fast start, each below 100 MiB. Set `thumbnail` to a small JPEG path and `ratio` to width divided by height, such as 0.5625 for portrait 9 by 16. If omitted, the thumbnail determines the ratio. For example, run `ffmpeg -ss 2 -i media/catalog/example.mp4 -frames:v 1 -vf "scale=640:640:force_original_aspect_ratio=decrease" -q:v 4 media/catalog/example.jpg`.
- **Edit or reorder** by changing titles, descriptions or file paths and adjusting numeric `order` values. Lower values enter the masonry first. Review titles marked `provisional` and remove that flag when approved.
- **Hide or remove** by setting `published` to false or deleting the record and its separating comma. Remove unused files separately after checking references. Hiding a record does not restrict file access.
- **Homepage** uses the IDs rafsan, skip and journey in left-to-right order in `workspace.config.js`. Keep those records published with `gallery` set to false. Replace their references before removing them. The monitor plays only `assets/videos/hero.mp4`. That single video is tracked and has no audio stream. Other files in its directory are ignored.
- **Playback** uses compressed Sapphire with a Facebook link. The center frame plays `media/catalog/skip.mp4` locally and keeps YouTube as its external link. The local export matches the published runtime of 11m 53s. RSXR and NPS require YouTube access while private. Private entries use title cards. For the Memories and The Reception open on YouTube because inline playback was unavailable. To retry embedding, change their `sourceType` to `YouTube` and test signed out. Public YouTube covers are saved locally to avoid contacting YouTube until selection.

## Section scroll gestures

- Vertical wheel and touch gestures request one adjacent section using `navigate()`. Wheel streams stay consumed until 240ms of inactivity, including momentum after a transition. Touch swipes stay consumed until release. The camera and hinge must also finish before another section gesture can start.
- Horizontal trackpad gestures, Shift-wheel and horizontal touch panning remain available in Films. Scroll gestures replace the current hash, while rail clicks still push history entries.

## About and Connect publication

- About uses notebook() in portfolio.js, the local Book and DM fonts, and assets/about/ for the portrait, wire and grain. Connect uses a warm editorial spread with a framed camera lens photograph (assets/about/connect-lenses.webp, optimized from assets/images/profile/profile.jpg), a prominent email link and three social rows. Desktop keeps each panel at one viewport. On smaller screens, scroll inside a long page and start a new gesture at the edge to change sections.
- Each animated navigation stop starts the portrait, page, photograph and text entrances via .entering. The existing laptop, vertical reveal and Connect slide still set the sequence.

- In `portfolio.js`, `navigate()` routes through the closed workspace, About and Connect in physical order. It waits for the existing Films camera and lid transitions before raising About. New destinations take over from the current position. Only the requested destination changes history.
- About rises from below. `positionConnect()` translates the final scroll interval into a horizontal slide above About. Paper edges live in `style.css`. Direct loads and reduced motion go straight to the requested panel.

## Laptop view for Films

- The desk laptop and Films tab both open `#films`. Home and Films share a sticky workspace with two scroll positions. Home or Escape reverses the camera. When media is expanded, the first Escape closes the media.
- `portfolio.js` mounts the original Films panel once in the lid. The gallery keeps its horizontal position and uses its two-row layout on very wide displays. About and Connect retain their own panels.
- `workspace.config.js` sets the hinge and timing. `workspace.js` frames the hinge with the existing focus controller. `workspace.css` handles the lid, keyboard, bezel and gallery reveal. Portrait screens adapt the lid to the viewport during the zoom. Direct Films links and reduced motion open in the focused position.

## Stage 4 single-viewport sections and Films gallery

- Films, About and Connect fit one viewport each. Stage 3 still handles navigation between panels.
- `gallery()` reads published entries from `data/media.js`. Only the selected tile creates a player.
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

Visit http://127.0.0.1:8000/ and refresh after changes. Stop the server with Control+C. Internet access is needed for YouTube and Facebook playback.
