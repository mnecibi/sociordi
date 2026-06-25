# SOCIORDI

A static website for **SOCIORDI** (l'Ordinateur Solidaire), a social and solidarity economy project by Association Pensee Nationale Libre in Mahdia, Tunisia. The site collects computer donations to fight the digital divide.

## Tech Stack

- **Frontend**: Vanilla HTML/CSS/JS (no framework, no build step)
- **Fonts**: Google Fonts (Poppins)
- **Deployment**: Nginx via Docker, built and pushed to Docker Hub (`mnecibi/sociordi`) via GitHub Actions on a self-hosted runner
- **Language**: French (all UI text is in French)

## Project Structure

- `index.html` — Single-page site (header, hero, counters, about, donation form, donors, footer)
- `style.css` — All styles
- `script.js` — Vanilla JS IIFE: config loading, counter animations, scroll reveal, form handling via `mailto:`
- `config.js` — Editable config (goal, counters, email, donors list). This is the primary file to update when stats or donors change
- `Dockerfile` — Nginx-based container serving the static files
- `.github/workflows/docker-image.yml` — CI/CD pipeline: builds and pushes Docker image on push/PR to `master`

## Key Patterns

- **Configuration**: All dynamic values (collection goal, counters, donor list, contact email) live in `config.js` as `window.SOCIORDI_CONFIG`. Update this file to change site data — no need to touch HTML or JS.
- **Form submission**: Uses `mailto:` links (no backend). Donations are also saved to `localStorage` under `sociordi_donations`.
- **Animations**: Counter animation uses `IntersectionObserver` + `requestAnimationFrame`. Scroll reveal uses `.reveal` / `.is-visible` CSS classes.
- **Phone validation**: Tunisian format — exactly 8 digits.

## Development

```sh
# Serve locally (any static server works)
npx live-server

# Or use Docker
docker build -t sociordi .
docker run -p 8080:80 sociordi
```

Note: `package.json` is a leftover from a previous project (prime-spiral) and is not used by this site.
