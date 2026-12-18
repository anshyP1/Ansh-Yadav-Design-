# Ansh Yadav — Portfolio

Personal portfolio of Ansh Yadav, interaction designer. It is a plain static website (HTML, CSS and a little JavaScript): no build step, no frameworks, no dependencies.

## Run it locally

From this folder:

```sh
python -m http.server 5173
```

Then open <http://127.0.0.1:5173>. Opening `index.html` straight from the folder mostly works too, but use the server to check videos and sounds.

Add `?skip` to the home page address to jump past the sticky-note intro.

## Folder structure

```
├── index.html            Home: sticky-note intro and stack of notes
├── work.html             Main case studies
├── other.html            Explorations and experiments
├── about.html            About, experience and the studio polaroids
├── contact.html
├── work/                 One page per project
└── assets/
    ├── css/style.css     All styles; the notepad theme is the block at the end
    ├── js/main.js        Intro gate, note stack, sounds, reveals, draggable polaroids
    ├── audio/            Page-flip and tape-peel sounds
    ├── pdf/              Full case-study PDFs ("Know more" buttons)
    ├── video/            Project videos
    └── img/
        ├── logo/         The "ay" logo: logo.svg, logo-512.png and the browser-tab icons
        ├── about/        Portrait and studio polaroids
        ├── home/         Home page photo
        ├── covers/       Project thumbnails on Work and Other
        └── projects/     Images used inside each project page, one folder per project
```

Source files, originals and anything the site doesn't use live outside this folder, in `../Portfolio-source`, so they aren't uploaded.

## Adding a project

1. Copy a page in `work/` that is close to what you need, and rename it (for example `work/new-project.html`).
2. Put its thumbnail in `assets/img/covers/` and its other images in `assets/img/projects/new-project/`.
3. Add a card for it to `work.html` or `other.html`. Copy an existing `<a class="card">` block.

## File naming rules

- Use lowercase letters and hyphens only, with no spaces: `cover-new-project.jpg`, not `Cover New Project.JPG`.
- Most web hosts are case-sensitive, so `Photo.jpg` and `photo.jpg` are different files. A link that works on your computer can break online.
- Keep web images under about 2000 px wide. Keep full-size originals in `Portfolio-source`.

## Logo

`assets/img/logo/` holds the "ay" logo: a white note tilted 6° with an orange offset shadow, and the letters in Poppins ExtraBold. The letters are drawn as shapes, so they look right without the font installed.

- `logo.svg` / `logo-512.png`: the logo for use elsewhere (social profiles, documents).
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: the browser-tab and phone home-screen icons. Every page links to them in its `<head>`. The favicon's letters are larger so they stay readable at 16 px.

The logo in the site's menu bar is live text styled in `style.css` (`.nav__logo`), so it isn't an image file.

## After changing the JavaScript

`index.html` loads `assets/js/main.js?v=peel1`. Change the `v=` value after editing `main.js` so that browsers fetch the new version instead of a cached one.

## Hosting

Upload the contents of this folder as they are. There's nothing to build.

- **GitHub Pages:** push the folder to a repository, then turn on Pages under Settings → Pages, serving from the main branch root.
- **Netlify / Vercel / Cloudflare Pages:** drag the folder in, or connect the repository. Leave the build command empty and set the publish directory to the root.

The largest files are `assets/video/breath.mp4` (21 MB) and `assets/img/covers/cover-invisible-air.gif` (12 MB). Both are under every host's limits.
