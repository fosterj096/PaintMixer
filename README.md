# J&J Paint Mix

A paint-mixing restoration game for phones. It is a plain static site (HTML, CSS and JavaScript) with no build step and no outside requests, so it runs from any static host.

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
