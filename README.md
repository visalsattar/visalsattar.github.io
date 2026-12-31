# visalsattar.github.io

My security portfolio: **https://visalsattar.github.io**

## What's on it

- **Title screen**: a 3D samurai that turns with the pointer. The angles are pre-rendered, so it runs on phones too.
- **Interactive terminal**: type `help` to ask it about my projects, certifications and contact details.
- **IDS demo**: step through two real tests of my [AI-based intrusion detection system](https://github.com/visalsattar/AI-Based-Intrusion-Detection-System-for-Real-Time-Threat-Detection): a replay of the traffic the models were trained on, and a live flood they missed. It plays out in a 3D city you can turn.
- **AI guard**: a three-lock puzzle about prompt injection. It is scripted, with no real AI behind it, and each lock explains why it failed.
- **Recruiter view**: a plain one-page summary, also at https://visalsattar.github.io/?brief
- **Projects, path and certifications**: what I've built and where I'm headed.
- **Writeups**: the first one finds a DDoS attack in CIC's Friday capture with Wireshark.

There are two flags on the site. If you find one, email it to visalsattar.dev@gmail.com.

## How it's built

Plain HTML, CSS and JavaScript with no framework and no build step. The 3D city uses a trimmed copy of three.js (MIT), stored in the repo. GitHub Pages serves the files as they are.

- Fonts are self-hosted, so the site makes no third-party requests.
- A Content Security Policy only allows resources from the site itself.

```
index.html               the homepage
assets/site.css          shared styles (homepage and writeups)
assets/site.js           terminal and IDS demo
assets/game.js           title screen, AI guard, badges, sound, recruiter view
assets/city.js           3D city for the IDS demo, loaded only when needed
assets/samurai/          pre-rendered angles (l for laptops, s for phones)
assets/media/            underwater clip
assets/vendor/           trimmed three.js and its license
assets/fonts/            self-hosted fonts
assets/Visal_Sattar_CV.pdf  public CV (no phone number; the full one goes to employers directly)
writeups/_template/      starting point for a new writeup
favicon.svg, favicon.ico, og-image.png
```

## Adding a writeup

1. Copy `writeups/_template/` to `writeups/<lab-name>/`.
2. Fill in every `[bracket]`, then delete the `robots` noindex line and set the canonical and `og:url` to the new address.
3. Add a card for the new page to the Writeups section of the homepage.

## Running it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk won't load the assets, because the site uses root-relative paths.
