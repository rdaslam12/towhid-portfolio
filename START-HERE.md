# Towhid Aslam • Local portfolio starter

Open this entire folder in the Antigravity desktop app or VS Code. Use the same folder in both apps, with one agent writing at a time. Keep this folder separate from your current GitHub checkout until the design is ready.

## Preview on your Mac

For a quick look, open site/index.html in your browser. To check videos and page navigation over HTTP, run this from a terminal in the extracted folder.

    python3 -m http.server 8000 --bind 127.0.0.1 --directory site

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

Only site/ contains the deployable frontend. Its files match the first private demo. The demo includes generated artwork, sample notes, sample montages and draft bio copy. Remove or replace them before public use. Replace the old Render reel URL with a durable source before switching the old site over. Check direct links, navigation, keyboard controls, playback while signed out, and whether to keep the noindex tag. Integrate through a branch of the existing repository once ready. Keep this starter's local Git history separate.
