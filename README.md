# visalsattar.github.io

My security portfolio: **https://visalsattar.github.io**

## What's on it

- **Pixel art room**: a desk, a computer that watches network traffic, a white cat and a window over a city, by day and by night. Every section has its own small scene.
- **Interactive terminal**: type `help` to ask it about my projects, certifications and contact details.
- **IDS demo**: step through two real tests of my [AI-based intrusion detection system](https://github.com/visalsattar/AI-Based-Intrusion-Detection-System-for-Real-Time-Threat-Detection): a replay of the traffic the models were trained on, and a live flood they missed. Each step is a small room that lights up when the traffic arrives.
- **AI guard**: a three-lock puzzle about prompt injection. It is scripted, with no real AI behind it, and each lock explains why it failed.
- **Recruiter view**: a plain one-page summary, also at https://visalsattar.github.io/?brief
- **Projects, path and certifications**: what I've built and where I'm headed.
- **Writeups**: the first one finds a DDoS attack in CIC's Friday capture with Wireshark, and the second finds botnet beaconing in the same capture.

There are two flags on the site. If you find one, email it to visalsattar.dev@gmail.com.

## How it's built

Plain HTML, CSS and JavaScript with no framework and no build step. GitHub Pages serves the files as they are.

- The scenes are drawn in code on canvas, so day and night share one drawing. They pause off screen and stay still when the visitor asks for reduced motion.
- Fonts are self-hosted. The only outside request is to the GitHub API, for the saved step of the quest map.
- A Content Security Policy only allows resources from the site itself.

```
index.html               the homepage
step.js                  the first step of the quest map, used until a plan is saved
assets/plan.js           reads the saved plan: a step number and ticks
assets/site.css          shared styles (homepage and writeups)
assets/site.js           terminal and IDS demo
assets/game.js           AI guard, badges, sound, recruiter view
assets/scenes.js         all pixel art scenes
assets/motion.css, .js   movements on scroll, hover, tap and Tab (icon movements adapted from AnimateIcons, MIT)
assets/design.css        layout of the homepage, loaded after site.css
assets/notch.js          the small bar under the header: time, IDS log line, new badges
assets/theme.js          day and night, and a new wallpaper on each visit; runs before the page is drawn
assets/media/            page wallpapers and footer pictures for day and night, and a still picture of the room for visitors without JavaScript
assets/fonts/            self-hosted fonts
assets/Visal_Sattar_CV.pdf  public CV (no photo, no phone number; the full one goes to employers directly)
window/                  a page that opens with a word; its text is encrypted in data.json
writeups/_template/      starting point for a new writeup
404.html                 shown for an address that does not exist
tests/check.py           checks links, ?v= numbers and pictures; runs on every pull request
favicon.svg, favicon.ico, og-image.png
```

## Adding a writeup

1. Copy `writeups/_template/` to `writeups/<lab-name>/`.
2. Fill in every `[bracket]`, then delete the `robots` noindex line and set the canonical and `og:url` to the new address.
3. Save each screenshot as PNG and as lossless WebP with the same name (`cwebp -lossless 1-name.png -o 1-name.webp`).
4. Add a numbered card for the new page to the Writeups section of the homepage, and use the same number in the label at the top of the page.
5. Run `python3 tests/check.py`. It lists broken links, old `?v=` numbers and pictures with a wrong size or no WebP.

## Moving the quest map on

The plan is ticked on the window page. "Save for everyone" there opens a prefilled GitHub issue with the label `plan`; the site reads the newest one, and only from the owner of this repository. It holds a step number and ticks, no text. Without a saved plan, the number in `step.js` counts. The walk, the flags, the labels under the map and the terminal's `path` command all follow it.

## Running it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk won't load the assets, because the site uses root-relative paths.
