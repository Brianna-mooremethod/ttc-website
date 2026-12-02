# Tenacious, Talented & Capable Inc. — Website

Static website for TTC (The Men of TTC). No build step: Netlify publishes this folder as-is.

- `index.html` — the homepage
- `assets/site.css` — styles
- `assets/site.js` — opening intro + donation picker
- `assets/img/` — photos and logo

## Opening intro
The homepage plays the **Crest** intro by default. Preview the others with a URL ending:
`?intro=montage`, `?intro=legacy`, `?intro=brotherhood`, or `?intro=none`.
To change the default, edit `DEFAULT_INTRO` at the top of `assets/site.js`.
