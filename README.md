# Chroma

A color studio for finding combinations that feel right, then trying them on UI and packaging designs. The app is static HTML, CSS, and JavaScript; it needs no backend, API keys, package installation, or build step.

## Features

- Browse 21 original artistic palette scenes in four style tabs, and search by mood, named color, or hex code.
- Build and adjust palettes using color harmony relationships.
- Extract a palette from an uploaded image, processed locally in the browser.
- Preview combinations on UI and packaging examples.
- Copy one color or a complete matching palette, and save favorites in your browser's local storage.
- Export named CSS variables with UI roles, Tailwind CSS v4 themes, JSON tokens, and SVG palette artwork.

All interface text is in English. The artwork was created with OpenAI's built-in image generation tool and optimized to JPEG for the app. Final creative prompts are recorded in [docs/ARTWORK-PROMPTS.md](docs/ARTWORK-PROMPTS.md). Palette HEX values are curated design tokens; rendered artwork shows light and material variations rather than exact uniform pixel values. Generated and uploaded colors receive descriptive studio names, not certified color-standard names.

DM Sans and DM Serif Display fonts are bundled locally, with their SIL Open Font License files in `dist/assets/fonts/`. The app makes no third-party network requests. The optional GitHub deployment workflow runs through GitHub Actions.

Saved palettes belong to the browser and site address where you saved them. They do not sync between devices or follow the app to a new address. Clearing browser site data removes them. Uploaded images stay on your device; the app does not send them to a server.

CMYK values are mathematical estimates, without a printer or paper color profile. Use a color-managed print workflow and a physical proof for packaging production.

## Run locally

Install Node.js 20 or newer, open a terminal in this folder, and run:

```sh
npm start
```

Open `http://127.0.0.1:8080`. No `npm install` is required. To choose a different port on macOS or Linux, run `PORT=3000 npm start`.

Run the JavaScript syntax checks with:

```sh
npm run check
npm test
```

Use the local server rather than opening `dist/index.html` as a file, because the app uses JavaScript modules.

Checks cover syntax, HEX validation, RGB/HSL round trips, contrast calculations, 160 seed/harmony combinations, and known-color image clustering. The palette data and artwork paths were checked, and the palette browsing, naming, saving, UI/packaging preview, and CSS export views were reviewed in desktop and narrow browser layouts. The native OS upload picker was not fully automated during verification; image clustering has automated coverage and an in-app **Try an example** action.

## Publish on GitHub Pages

1. Create a GitHub repository and push this folder's contents to its `main` branch. Include `dist/`, `package.json`, and the hidden `.github/workflows/pages.yml` file. The workflow must live at the repository root under `.github/workflows/`.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and run **Deploy Chroma to GitHub Pages** manually, or push another commit to `main`.
4. When deployment succeeds, open the site URL shown in that workflow or in **Settings → Pages**.

Every subsequent push to `main` deploys the contents of `dist/`. If your default branch has another name, update `branches: [main]` in the workflow. All app asset paths are relative, so GitHub Pages project URLs work without changing a base URL.

The included workflow follows GitHub's official [custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), including its current action references. See also [configuring the publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Files

- `dist/` — complete app and browser assets; deploy this directory.
- `server.mjs` — dependency-free local preview server; it is not needed by GitHub Pages.
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow.

Make app edits inside `dist/`, run the syntax check, and refresh your local preview before committing.
