# Truck Wala 🚛

A single-page website that wraps a YouTube Music playlist in a custom Indian-truck-art themed player UI. 90s Bollywood highway anthems — Kumar Sanu, Altaf Raja, Udit Narayan — played through a "cassette deck" player skin with bilingual Hindi/English truck-culture theming.

## Features

- **Custom player bar** — album art disc, seek bar, shuffle/prev/play-pause/next/queue controls
- **YouTube IFrame API** — hidden iframe, all UI is custom-built
- **Rotating truck-art quotes** — classic Hindi folk sayings, auto-rotated every 12 seconds
- **Horn OK Please button** — plays a horn sound effect via Web Audio API
- **Live clock** — updates every second
- **Simulated highway counter** — decorative "X on the highway" counter
- **Queue overlay** — scrollable playlist panel with track selection
- **Glassmorphism UI** — frosted-glass player bar, horn pill, and queue panel
- **Mobile-first** — responsive layout, works on 375px viewports
- **Reduced motion** — respects `prefers-reduced-motion`

## Tech Stack

- Plain HTML / CSS / JavaScript (ES modules)
- No framework, no build step, no backend
- YouTube IFrame Player API (only external dependency)
- Google Fonts: Baloo 2 + Yatra One

## Local Development

Just serve the project root statically:

```bash
# Using Python
python -m http.server 8000

# Using Node
npx serve .

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Deployment (Vercel)

1. Push to a GitHub repository
2. In Vercel: **Add New Project** → import the repo
3. Framework preset: **Other**
4. No build command, output directory = project root
5. Deploy — no environment variables needed

## Project Structure

```
truck-wala/
├── index.html          # Single HTML page
├── css/
│   └── style.css       # All styling
├── js/
│   ├── main.js         # Boot module
│   ├── clock.js        # Live time display
│   ├── highway.js      # Simulated counter
│   ├── quotes.js       # Rotating truck-art sayings
│   ├── player.js       # YouTube IFrame wrapper
│   ├── queue.js        # Playlist overlay
│   ├── horn.js         # Horn sound effect
│   └── data.js         # Quotes + playlist arrays
├── assets/
│   ├── img/            # Backgrounds, favicon, OG image
│   └── audio/          # Horn sound effect
├── vercel.json         # Deployment config
└── README.md
```

## Assets to Replace

- **`assets/audio/horn.mp3`** — currently a placeholder. Replace with a real Indian truck horn from a royalty-free source (Freesound, Pixabay Audio)
- **`assets/img/bg-*.png`** — generated truck art backgrounds. Replace with commissioned/sourced artwork if desired

## License

MIT
