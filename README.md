<a href="https://visalsattar.github.io"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/banner-still.webp" /><img src="./assets/readme/banner.webp" width="100%" alt="Visal Sattar. My security portfolio, visalsattar.github.io. Pixel art room at night: a person works at a computer that watches network traffic, a white cat sits on the rug, and the window looks over a city." /></picture></a>

My security portfolio, drawn as pixel art scenes that answer a tap, by day and by night. **[Open the site →](https://visalsattar.github.io)** · [Recruiter view, one plain page →](https://visalsattar.github.io/?brief)

### <img src="./assets/readme/heading-ids.svg" height="34" alt="IDS demo" />

<a href="https://visalsattar.github.io/#ids"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/ids-still.webp" /><img src="./assets/readme/ids.webp" width="100%" alt="Pixel art: packets travel from a server to a shield, which turns red at an attack" /></picture></a>

**[Run the demo →](https://visalsattar.github.io/#ids)** · [Code →](https://github.com/visalsattar/AI-Based-Intrusion-Detection-System-for-Real-Time-Threat-Detection)

My main project: a real-time intrusion detection system that captures live traffic, scores each flow with machine-learning models and sends alerts to a dashboard. On the site you can step through two real tests: a replay of the traffic the models were trained on, and a live flood they missed.

<details>
<summary><b>Results, and what it can't do</b></summary>
<br>

- **99.50% F1** for the Random Forest, on a held-out CICIDS2017 split of 45,149 flows. DDoS traffic only.
- **99.4% replay recall** at 100% precision, up from 52% after I fixed three mismatches in my feature extractor. This is mostly training-period traffic, so it checks the extractor, not new attacks.
- **1-second rate rule**, added after the models missed a real flood from my phone.
- **284 automated tests.**
- **Known limit:** the models only recognise attack types they were trained on; that's why the rate rule exists.

</details>

### <img src="./assets/readme/heading-projects.svg" height="34" alt="Projects" />

<a href="https://visalsattar.github.io/#projects"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/projects-still.webp" /><img src="./assets/readme/projects.webp" width="100%" alt="Pixel art: a classroom with a mind drawn on the board between the letter Z and its Urdu match, bookshelves and a padlock" /></picture></a>

**Zehn Academy** · [Open the site →](https://zehnacademy.vercel.app)

A free learning site with 130+ courses in simple English, most of them also in Urdu. I built it for my family with Claude Code, in plain JavaScript on Supabase and Vercel. The lessons were written with AI help.

<a href="https://github.com/visalsattar/Underwater_Trash_Detection_with_YOLOv8"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/trash-still.webp" /><img src="./assets/readme/trash.webp" width="100%" alt="Pixel art: a yellow submarine shines a light on a can on the sea floor and marks it with a detection box" /></picture></a>

**Underwater trash detection** · [Code →](https://github.com/visalsattar/Underwater_Trash_Detection_with_YOLOv8)

A YOLOv8s segmentation model fine-tuned on the TrashCan underwater dataset and served through a Flask app. It reached 0.712 box mAP@50 after a 10-epoch baseline run.

<details>
<summary><b>Three small projects</b></summary>
<br>

<a href="https://github.com/visalsattar/phishing-triage-toolkit"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/phishing-still.webp" /><img src="./assets/readme/phishing.webp" width="100%" alt="Pixel art: a screen checks a list of emails and marks one red, beside a hooked envelope" /></picture></a>

**Phishing triage toolkit** · [Analysis →](https://github.com/visalsattar/phishing-triage-toolkit)

A four-email phishing campaign analysed against a legitimate control, with a checklist for non-technical staff and a SOC decision tree.

<a href="https://github.com/visalsattar/classical-cipher-breaker"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/cipher-still.webp" /><img src="./assets/readme/cipher.webp" width="100%" alt="Pixel art: a board turns KHOOR into HELLO beside a letter-count chart" /></picture></a>

**Caesar cipher cracker** · [Code →](https://github.com/visalsattar/classical-cipher-breaker)

Recovers the key from ciphertext alone, by comparing letter counts with normal English.

<a href="https://github.com/visalsattar/password-strength-checker"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/password-still.webp" /><img src="./assets/readme/password.webp" width="100%" alt="Pixel art: a password field with a strength bar beside a green padlock" /></picture></a>

**Password strength checker** · [Code →](https://github.com/visalsattar/password-strength-checker)

A command-line tool that rates a password, rejects 10,000 known leaked ones, hides what you type and gives specific tips.

</details>

### <img src="./assets/readme/heading-experience.svg" height="34" alt="Experience" />

<a href="https://visalsattar.github.io/#experience"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/experience-still.webp" /><img src="./assets/readme/experience.webp" width="100%" alt="Pixel art: an office with a window over farm fields, and a web page on a computer and a phone" /></picture></a>

**Web Development & Database Intern** · Bureau of Agriculture Information KP, Peshawar · Jun to Dec 2023

- Built responsive web pages for the Bureau, for phones, tablets and desktops.
- Designed the SQL schemas and queries behind the department's internal reports.
- Wrote a JavaScript time-tracking tool that staff used.

### <img src="./assets/readme/heading-guard.svg" height="34" alt="AI guard" />

<a href="https://visalsattar.github.io/#guard"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/guard-still.webp" /><img src="./assets/readme/guard.webp" width="100%" alt="Pixel art: a robot guards a round vault door with three locks" /></picture></a>

**[Try to trick it →](https://visalsattar.github.io/#guard)**

A three-lock puzzle about prompt injection. Warden protects three code words: talk it into leaking each one. It is scripted, with no real AI behind it, and each lock explains why it failed.

### <img src="./assets/readme/heading-writeups.svg" height="34" alt="Writeups" />

<a href="https://visalsattar.github.io/#writeups"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/writeups-still.webp" /><img src="./assets/readme/writeups.webp" width="100%" alt="Pixel art: a desk with an open notebook, a lamp and a sleeping cat under a chart with one tall spike" /></picture></a>

Two Wireshark labs on CIC's Friday capture:

1. **[Finding the DDoS →](https://visalsattar.github.io/writeups/cic-friday-ddos-wireshark/)** How I isolated 95,683 attack connections to one web server, and the two filters that weren't good enough first.
2. **[Finding botnet beaconing →](https://visalsattar.github.io/writeups/cic-friday-botnet-beaconing-wireshark/)** How I found a Windows machine calling the same outside server every 101 seconds, and why my first guess about the timing was wrong.

### <img src="./assets/readme/heading-terminal.svg" height="34" alt="Interactive terminal" />

<a href="https://visalsattar.github.io"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/terminal-still.webp" /><img src="./assets/readme/terminal.webp" width="100%" alt="Pixel art: a computer on a desk beside an antenna, with traffic moving across its screen" /></picture></a>

**[Open it →](https://visalsattar.github.io)**

Ask the page a question. Type `help` to see what it knows: who I am, my projects, certifications, path and contact details.

### <img src="./assets/readme/heading-recruiter.svg" height="34" alt="Recruiter view" />

<a href="https://visalsattar.github.io/?brief"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/recruiter-still.webp" /><img src="./assets/readme/recruiter.webp" width="100%" alt="Pixel art: a person with a red mug beside a checklist being ticked" /></picture></a>

**[Read the one-page summary →](https://visalsattar.github.io/?brief)**

Everything a recruiter needs on one plain page, with no scenes and no games.

### <img src="./assets/readme/heading-path.svg" height="34" alt="Quest map" />

<a href="https://visalsattar.github.io/#path"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/path-still.webp" /><img src="./assets/readme/path.webp" width="100%" alt="Pixel art: flags along a path up a hill at night" /></picture></a>

**[See where I am on it →](https://visalsattar.github.io/#path)**

My plan from here to an offensive security role: foundations, web hacking, certification, AI red teaming, real-world proof, then a job breaking systems to make them safer.

### <img src="./assets/readme/heading-education.svg" height="34" alt="Education" />

<a href="https://visalsattar.github.io/#education"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/education-still.webp" /><img src="./assets/readme/education.webp" width="100%" alt="Pixel art: a framed degree on the wall beside a graduation cap on a stack of books" /></picture></a>

**BS Computer Science** · The University of Agriculture, Peshawar · Dec 2022 to Oct 2026

**Languages:** English (B2), Urdu (C1), Pashto (native)

### <img src="./assets/readme/heading-certificates.svg" height="34" alt="Certificates" />

<a href="https://visalsattar.github.io/#education"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/certificates-still.webp" /><img src="./assets/readme/certificates.webp" width="100%" alt="Pixel art: a framed certificate beside an open book" /></picture></a>

- **Google Cybersecurity Professional Certificate**, completed May 2026 · [Verify →](https://www.credly.com/go/uoRYycZS)
- **CompTIA Security+ (SY0-701)**, in progress, exam planned for early 2027

### <img src="./assets/readme/heading-skills.svg" height="34" alt="Skills" />

<a href="https://visalsattar.github.io/#skills"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/skills-still.webp" /><img src="./assets/readme/skills.webp" width="100%" alt="Pixel art: a laptop with lines of code and a red toolbox under a board of tools" /></picture></a>

- **Security and networking:** network traffic analysis, intrusion detection, packet capture, TCP/IP, Scapy, Npcap, phishing email analysis
- **Systems and tools:** Linux, Windows, PowerShell, Wireshark, Docker, Docker Compose, Git
- **Programming:** Python, SQL, JavaScript
- **Machine learning:** scikit-learn, TensorFlow/Keras, Random Forest, Autoencoder, CNN, YOLOv8, PyTorch
- **Backend and web:** Flask, Redis Streams, Socket.IO, React, HTML, CSS, Bootstrap, database design
- **AI tools:** AI-assisted development with Claude Code, Codex and Gemini

### <img src="./assets/readme/heading-contact.svg" height="34" alt="Contact" />

<a href="https://visalsattar.github.io/#contact"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/contact-still.webp" /><img src="./assets/readme/contact.webp" width="100%" alt="Pixel art: a red mailbox and a white cat under a street lamp at night" /></picture></a>

Based in Peshawar. Open to entry-level security and IT roles: on-site in Pakistan, remote, or relocating abroad.

visalsattar.dev@gmail.com · [LinkedIn](https://linkedin.com/in/visalsattar) · [GitHub](https://github.com/visalsattar) · [X](https://x.com/visalsattardev) · [CV (PDF)](https://visalsattar.github.io/assets/Visal_Sattar_CV.pdf)

There are two flags on the site. If you find one, email it to me.

---

### <img src="./assets/readme/heading-how-its-built.svg" height="34" alt="How it's built" />

Plain HTML, CSS and JavaScript with no framework and no build step. GitHub Pages serves the files as they are.

- The scenes are drawn in code on canvas, so day and night share one drawing. They pause off screen and stay still when the visitor asks for reduced motion.
- Fonts are self-hosted. There are two outside requests: to the GitHub API, for the saved step of the quest map, and, only once the window page is open, to a Supabase database that keeps its notes, already encrypted.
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
assets/season.js         the day in the telescope and the window page: place, weather, season, special days
assets/scenes.js         all pixel art scenes
assets/motion.css, .js   movements on scroll, hover, tap and Tab (icon movements adapted from AnimateIcons, MIT)
assets/design.css        layout of the homepage, loaded after site.css
assets/theme.js          day and night, and a new wallpaper on each visit; runs before the page is drawn
assets/writeup.js        the section list beside a writeup
assets/window.css, .js   styles and code of the window page
assets/media/            page wallpapers and footer pictures for day and night, and a still picture of the roof for visitors without JavaScript
assets/readme/           the pictures in this README
assets/fonts/            self-hosted fonts
assets/Visal_Sattar_CV.pdf  public CV (no photo, no phone number; the full one goes to employers directly)
window/                  a page that opens with a word; its text is encrypted in data.json
writeups/_template/      starting point for a new writeup
404.html                 shown for an address that does not exist
robots.txt, sitemap.xml  help search engines find the public pages
tests/check.py           checks links, ?v= numbers, pictures and the sitemap; runs on every pull request
tests/plan.mjs           checks the rule that moves the quest map
favicon.svg, favicon.ico, og-image.png
```

</details>

<details>
<summary><b>Adding a writeup</b></summary>
<br>

1. Copy `writeups/_template/` to `writeups/<lab-name>/`.
2. Fill in every `[bracket]`, then delete the `robots` noindex line and set the canonical and `og:url` to the new address.
3. Save each screenshot as PNG and as lossless WebP with the same name (`cwebp -lossless 1-name.png -o 1-name.webp`).
4. Add a numbered card for the new page to the Writeups section of the homepage, and use the same number in the label at the top of the page.
5. Add the new address to `sitemap.xml`.
6. Run `python3 tests/check.py`. It lists broken links, old `?v=` numbers, pictures with a wrong size or no WebP, and pages missing from the sitemap.

</details>

<details>
<summary><b>Moving the quest map on</b></summary>
<br>

The plan is ticked on the window page. "Save for everyone" there opens a prefilled GitHub issue with the label `plan`; the site reads the newest one, and only from the owner of this repository. It holds a step number and ticks, no text. Without a saved plan, the number in `step.js` counts. I am on the first step with an open line, and each tick moves the character a little further towards the next flag; when every line of a step is ticked, it is done and the next one starts. The walk, the flags, the labels under the map and the terminal's `path` command all follow it. Ticks that are not saved yet show on the map only in the browser that made them.

</details>

<details>
<summary><b>Running it locally</b></summary>
<br>

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk won't load the assets, because the site uses root-relative paths.

</details>
