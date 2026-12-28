# J&J Paint Mix

A paint-mixing restoration game for phones. It is a plain static site (HTML, CSS and JavaScript) with no build step and no outside requests, so it runs from any static host.

## Host on GitHub Pages

1. Create a repository and put the contents of this folder at its root, so `index.html` sits at the top level.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`, and save.
4. After a minute the game is live at `https://<your-username>.github.io/<repo-name>/`.

All paths are relative, so it also works from a subfolder or a custom domain. Pages serves over HTTPS, which offline play and installing need.

## Install on iPhone (iOS 16.4 or later, including iPhone 14, 15 and newer)

1. Open the Pages link in Safari.
2. Tap **Get the app** on the title screen for the steps, or do this yourself: tap **Share** (on newer iOS it is under the **•••** menu), then **Add to Home Screen**, keep **Open as Web App** on, and tap **Add**.

J&J Paint Mix then opens full screen from its icon, with no browser bars, and works offline. On Android and desktop Chrome or Edge, **Get the app** shows the browser's own install prompt.

## Pushing an update

Change the files and push. Installed copies fetch the new files in the background and use them on the next launch.

If you add or rename a file, add it to `FILES` in `sw.js` and bump the `CACHE` name, for example `paintmix-v6`.

## Save data

Progress is kept in the browser's local storage on each device. The home-screen app keeps its own save, separate from Safari's.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page shell and screens |
| `css/style.css` | Wood-easel theme |
| `js/color.js` | Colour science (spectra, lights, colour difference) |
| `js/pigments.js` | The 16 paint tubes and the paint-mixing model |
| `js/paintings.js` | The paintings, their patches and recipes, and Shifting Light puzzles |
| `js/cats.js` | Justin and the cats: critic lines, cat drawings, cameos, the pointing guys |
| `js/game.js` | Game screens, scoring and saving |
| `sw.js` | Offline cache |
| `manifest.webmanifest`, `icons/` | App name and home-screen icons |
| `fonts/` | Self-hosted Nunito font (SIL Open Font License) |
