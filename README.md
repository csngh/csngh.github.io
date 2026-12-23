# csngh.github.io

Personal site of Chetan Singh, CTO and product lead: https://csngh.github.io/

Plain HTML, CSS and JavaScript. No framework, no build step, and nothing loaded from other servers.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page and all its content |
| `style.css` | Layout and look |
| `main.js` | Navigation, reveal on scroll, project clips, the live demo |
| `motion.js`, `motion.css` | Intro, particles, parallax, tilt, cursor |
| `404.html` | Shown for unknown addresses |
| `assets/` | Fonts, icon sprite, logos, project images and clips |

## Good to know

- **Motion:** it is off for visitors whose system asks for less motion, and anyone can switch it in the footer.
- **After changing CSS or JS:** raise the `?v=` number in `index.html` and `404.html`, so browsers fetch the new file.
- **Font licence:** IBM Plex, SIL Open Font License 1.1.
