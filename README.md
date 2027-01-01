<a href="https://visalsattar.github.io"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/banner-still.webp" /><img src="./assets/readme/banner.webp" width="100%" alt="Visal Sattar. My security portfolio, visalsattar.github.io. Pixel art room at night: a person works at a computer that watches network traffic, a white cat sits on the rug, and the window looks over a city." /></picture></a>

My security portfolio, drawn as pixel art rooms, by day and by night. **[Open the site →](https://visalsattar.github.io)** · [Recruiter view, one plain page →](https://visalsattar.github.io/?brief)

### <img src="./assets/readme/heading-whats-on-it.svg" height="34" alt="What's on it" />

<table>
<tr>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#ids"><img src="./assets/readme/ids.webp" width="100%" alt="Pixel art: packets travel from a server to a shield, which turns red at an attack" /></a><br /><b><a href="https://visalsattar.github.io/#ids">IDS demo</a></b><br />Step through two real tests of my <a href="https://github.com/visalsattar/AI-Based-Intrusion-Detection-System-for-Real-Time-Threat-Detection">AI-based intrusion detection system</a>: a replay of the traffic the models were trained on, and a live flood they missed.</td>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#projects"><img src="./assets/readme/projects.webp" width="100%" alt="Pixel art: a classroom with a mind drawn on the board between the letter Z and its Urdu match" /></a><br /><b><a href="https://visalsattar.github.io/#projects">Projects</a></b><br />What I've built, including <a href="https://zehnacademy.vercel.app">Zehn Academy</a>, a free learning site in simple English and Urdu.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#guard"><img src="./assets/readme/guard.webp" width="100%" alt="Pixel art: a robot guards a round vault door with three locks" /></a><br /><b><a href="https://visalsattar.github.io/#guard">AI guard</a></b><br />A three-lock puzzle about prompt injection. It is scripted, with no real AI behind it, and each lock explains why it failed.</td>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#writeups"><img src="./assets/readme/writeups.webp" width="100%" alt="Pixel art: a desk with an open notebook, a lamp and a sleeping cat under a chart with one tall spike" /></a><br /><b><a href="https://visalsattar.github.io/#writeups">Writeups</a></b><br />Two Wireshark labs on CIC's Friday capture: <a href="https://visalsattar.github.io/writeups/cic-friday-ddos-wireshark/">finding the DDoS</a> and <a href="https://visalsattar.github.io/writeups/cic-friday-botnet-beaconing-wireshark/">finding botnet beaconing</a>.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://visalsattar.github.io"><img src="./assets/readme/terminal.webp" width="100%" alt="Pixel art: a laptop with lines of code beside a red toolbox" /></a><br /><b><a href="https://visalsattar.github.io">Interactive terminal</a></b><br />Type <code>help</code> to ask it about my projects, certifications and contact details.</td>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/?brief"><img src="./assets/readme/recruiter.webp" width="100%" alt="Pixel art: a person with a red mug beside a checklist with every box ticked" /></a><br /><b><a href="https://visalsattar.github.io/?brief">Recruiter view</a></b><br />A plain one-page summary, for when there is no time to look around.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#path"><img src="./assets/readme/path.webp" width="100%" alt="Pixel art: flags along a path up a hill at night" /></a><br /><b><a href="https://visalsattar.github.io/#path">Path</a></b><br />A quest map of where I'm headed, with my education, certifications and skills after it.</td>
<td width="50%" valign="top"><a href="https://visalsattar.github.io/#contact"><img src="./assets/readme/contact.webp" width="100%" alt="Pixel art: a red mailbox and a white cat under a street lamp at night" /></a><br /><b><a href="https://visalsattar.github.io/#contact">Contact</a></b><br />Email, GitHub, LinkedIn and X, and my CV to download.</td>
</tr>
</table>

There are two flags on the site. If you find one, email it to visalsattar.dev@gmail.com.

### <img src="./assets/readme/heading-how-its-built.svg" height="34" alt="How it's built" />

Plain HTML, CSS and JavaScript with no framework and no build step. GitHub Pages serves the files as they are.

- The scenes are drawn in code on canvas, so day and night share one drawing. They pause off screen and stay still when the visitor asks for reduced motion.
- Fonts are self-hosted. The only outside request is to the GitHub API, for the saved step of the quest map.
- A Content Security Policy only allows resources from the site itself.

<details>
<summary><b>What each file does</b></summary>
<br>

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
assets/theme.js          day and night, and a new wallpaper on each visit; runs before the page is drawn
assets/writeup.js        the section list beside a writeup
assets/window.css, .js   styles and code of the window page
assets/media/            page wallpapers and footer pictures for day and night, and a still picture of the room for visitors without JavaScript
assets/readme/           the pictures in this README
assets/fonts/            self-hosted fonts
assets/Visal_Sattar_CV.pdf  public CV (no phone number; the full one goes to employers directly)
window/                  a page that opens with a word; its text is encrypted in data.json
writeups/_template/      starting point for a new writeup
404.html                 shown for an address that does not exist
robots.txt, sitemap.xml  help search engines find the public pages
tests/check.py           checks links, ?v= numbers, pictures and the sitemap; runs on every pull request
favicon.svg, favicon.ico, og-image.png
```

</details>

### <img src="./assets/readme/heading-adding-a-writeup.svg" height="34" alt="Adding a writeup" />

1. Copy `writeups/_template/` to `writeups/<lab-name>/`.
2. Fill in every `[bracket]`, then delete the `robots` noindex line and set the canonical and `og:url` to the new address.
3. Save each screenshot as PNG and as lossless WebP with the same name (`cwebp -lossless 1-name.png -o 1-name.webp`).
4. Add a numbered card for the new page to the Writeups section of the homepage, and use the same number in the label at the top of the page.
5. Add the new address to `sitemap.xml`.
6. Run `python3 tests/check.py`. It lists broken links, old `?v=` numbers, pictures with a wrong size or no WebP, and pages missing from the sitemap.

### <img src="./assets/readme/heading-quest-map.svg" height="34" alt="Moving the quest map on" />

The plan is ticked on the window page. "Save for everyone" there opens a prefilled GitHub issue with the label `plan`; the site reads the newest one, and only from the owner of this repository. It holds a step number and ticks, no text. Without a saved plan, the number in `step.js` counts. The walk, the flags, the labels under the map and the terminal's `path` command all follow it.

### <img src="./assets/readme/heading-running-locally.svg" height="34" alt="Running it locally" />

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk won't load the assets, because the site uses root-relative paths.
