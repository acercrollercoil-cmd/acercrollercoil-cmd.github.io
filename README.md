# Under the Same Sky — Holiday Pixel Greeting

A quiet, mobile-friendly pixel-art greeting for Christmas and the New Year. No build tools, no frameworks, and zero external audio files — ready to host directly on **GitHub Pages**.

## Personalize Your Message

Open [`config.js`](./config.js) and edit:

- `recipientName`, `senderName`, `yearLabel`, `dateLabel`
- `opening` — title, eyebrow, subtitle, button text
- `christmasLines` — lines shown as the lantern drifts between the two cottages
- `transitionLine` — line shown as Christmas turns into the New Year
- `newYear` — fireworks headline, subtitle, envelope button text
- `letter` — your personal note, closing, signature, and date
- `timing` — pace of the Christmas and transition scenes (milliseconds)
- `audio` — turn the built-in Web Audio music box on/off and adjust volume

## Preview Locally

Double-click `index.html` in your browser (classic scripts are used so it works without a local server).

## Host on GitHub Pages

1. Create a new GitHub repository and push this folder to the `main` branch.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. After a minute, your greeting will be live at `https://<your-username>.github.io/<repo-name>/`.

> **Privacy note:** Free GitHub Pages uses a **public repository**. Search engines are discouraged via `noindex, nofollow`, but anyone visiting the repo URL can read `config.js`. Avoid putting sensitive personal information (addresses, full names, secrets) inside `config.js`.
