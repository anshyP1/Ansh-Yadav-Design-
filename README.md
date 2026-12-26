# Ansh Yadav: Portfolio

The portfolio website of Ansh Yadav, interaction designer. It is a plain static site made with HTML, CSS and a little JavaScript, so there is nothing to install or build.

## Projects

**Work**

| Project | Year | Type |
| --- | --- | --- |
| Invisible AIR | 2026 | Data Visualisation |
| Mahindra Scorpio – Driver Cockpit Experience | 2025 | Automotive Layout Exploration |
| Design Repository | 2025 | Digital Product Design |
| Hitachi AC Remote | 2025 | Layout Exploration |
| Vedam | 2026 | Healthcare Digital Experience |

**Other:** The Living Cave, Museum Hologram, Piece Studio, Breath, MILO

## Run it locally

From this folder:

```sh
python -m http.server 5173
```

Then open <http://127.0.0.1:5173>. Add `?skip` to the home page address to jump past the sticky-note intro.

## Folder structure

```
├── index.html            Home: sticky-note intro and stack of notes
├── work.html             Main projects
├── other.html            Explorations and experiments
├── about.html            About, experience, map and tools notes, studio polaroids
├── contact.html
├── work/                 One page per project
└── assets/
    ├── css/style.css     All styles
    ├── js/main.js        Intro, note stack, sounds, scroll effects, tools note, polaroids
    ├── audio/            Page-flip and tape-peel sounds
    ├── pdf/              Case-study PDFs, opened by the "Know more" buttons
    ├── video/            Project videos
    └── img/
        ├── logo/         "ay" logo and browser-tab icons
        ├── about/        Portrait and studio polaroids
        ├── home/         Home page photo
        ├── covers/       Project thumbnails
        └── projects/     Images for the project pages, one folder per project
```

The font is Poppins, loaded from Google Fonts.

## Hosting

Upload everything in this folder, keeping the folder structure. `index.html` must stay at the top level.

- **GitHub Pages:** push the folder to a repository with Git or GitHub Desktop, then go to Settings → Pages and serve from the root of the main branch.
- **Netlify or Vercel:** connect the repository. Leave the build command empty and use the root as the publish directory.
- **Cloudflare Pages:** same settings, but shrink the GIF below first.

**Large file:** `assets/img/covers/cover-invisible-air.gif` is 25.5 MiB. That is over the 25 MiB per-file limit for Cloudflare Pages and for uploading through GitHub's website. Pushing with Git or GitHub Desktop works.

## Updating the site

**Text:** edit the matching `.html` file and upload it again.

**CSS or JavaScript:** some pages load these files with a version tag, such as `style.css?v=tools2` in `about.html` and `main.js?v=peel1` in `index.html`. Change the tag after an edit so returning visitors get the new version.

**New project:**

1. Copy a similar page in `work/` and rename it.
2. Put the thumbnail in `assets/img/covers/` and the other images in `assets/img/projects/project-name/`.
3. Copy an existing card in `work.html` or `other.html` and update its link, image and text.
4. Highlight key phrases only: `<span class="t-problem">` for problems and context, `<span class="t-solution">` for solutions.

**File names:** use lowercase letters with no spaces. Most hosts treat `Photo.jpg` and `photo.jpg` as different files, so a link can work on your computer and still break online.
