# SOCIORDI — L'Ordinateur Solidaire

A social and solidarity project by **Association Pensée Nationale Libre** (Mahdia, Tunisia) to collect, recondition, and redistribute used computers — fighting the digital divide one machine at a time.

## Features

- **Live counters** — Animated stats showing computers collected, reconditioned, and beneficiaries helped
- **Donation form** — Submit computer donations directly from the website
- **Progress bar** — Visual tracker toward the collection goal
- **Easy configuration** — Update all stats and settings from a single `config.js` file
- **Responsive design** — Works on desktop and mobile

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- Browserify / Watchify (module bundling)
- Docker + nginx (deployment)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)

### Install

```bash
npm install
```

### Run locally

```bash
npm start
```

### Development (with file watching)

```bash
npm run dev
```

### Production build

```bash
npm run build
```

## Docker

```bash
docker build -t sociordi .
docker run -p 80:80 sociordi
```

## Configuration

Edit `config.js` to update the site:

```js
window.SOCIORDI_CONFIG = {
    goal: 150,           // collection target
    collected: 42,       // computers collected so far
    reconditioned: 17,   // computers reconditioned
    helped: 63,          // beneficiaries helped
    email: 'pnlmahdia@gmail.com',
    emailSubject: 'Nouveau don SOCIORDI',
    donors: [
        { name: 'Association Pensée Nationale Libre', url: 'https://www.pnlmahdia.tn' },
        // add more donors here
    ]
};
```

## License

MIT — see [LICENSE](LICENSE) for details.
