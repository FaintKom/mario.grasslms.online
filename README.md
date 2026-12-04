# mario.grasslms.online

Static portfolio site, live at <https://mario.grasslms.online>. The workflow `.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages, so a change goes live a few minutes after it lands on `main`. The build copies this repository as it is and adds the games under `games/`, which it takes from the private repos `FaintKom/2d-project` and `FaintKom/cardgame` with the read-only token in the secret `GAMES_READ_TOKEN`. The workflow also runs every six hours, so a new version of a game reaches the site without a commit here.

To preview the built site locally, clone both game repos, run `npm ci` and `npm run build -- --base=./` in `cardgame`, and then run `sh .github/build-site.sh . <2d-project> <cardgame> <output dir>`.

## Local preview

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Home page: cases, demos, GrassLMS exercise carousel, tools, contact. Styles and scripts are inline |
| `assets/`, `previews/` | Demo card screenshots and the link preview image |
| `favicon.svg`, `icon.svg`, `og.png` | Tab icons and the older link preview |
| `games/index.html` | The games page. The game folders and covers next to it exist only in the built site |
| `pipeline/engagement/` | SDR onboarding: the mini-OS shell and six SCORM modules |
| `pipeline/mini-cases/` | Three SCORM mini-cases with their own index page |
| `pipeline/fintech-fraud-triage/`, `vishing-call/`, `incident-response/`, `typing/` | Standalone scenario demos |
| `pipeline/artefacts/compliance-microlearning/` | Compliance micro-course design map and playable Unit 1 |
| `pipeline/kids-interactives/` | Catalogue of twenty-four activities for children |
| `pipeline/line/` | Line, an app for training support operators, as a demo that runs without its server and its AI, with a page of screenshots from the working version |
| `pipeline/_shared/` | Desktop-only notice for the simulations and the vendored React 18 production build |

## Mini-cases build

The three cases are written in JSX (`pipeline/mini-cases/case-*-app.jsx`). The pages load the compiled `case-*-app.js` next to them, with React and ReactDOM from `pipeline/_shared/vendor/`, so nothing is compiled in the browser and no CDN is needed. After editing a `.jsx` file, rebuild with Node installed:

```sh
sh pipeline/mini-cases/build.sh
```

Commit the `.jsx` source and the rebuilt `.js` together.

## Line demo build

The demo in `pipeline/line/` is built from the private `tov-trainer` repo, whose demo mode answers every request in the browser from the seed files and leaves the AI out. The Onest font and everything else the page loads are in `pipeline/line/assets/`. To rebuild it after the app changes, run `npm ci` in a checkout of `tov-trainer` and then:

```sh
sh pipeline/line/build.sh <path to the tov-trainer checkout>
```

The script runs `npx vite build --mode demo --base=./` there and replaces `index.html` and `assets/`. It does not touch `with-ai.html` and `shots/`, which hold three screenshots of the working version with the AI's answers.

## Notes

- DNS: `mario.grasslms.online` is a CNAME to `faintkom.github.io`.
