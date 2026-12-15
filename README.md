# Traceloft website

Static marketing site for Traceloft (custom AI engineering). No build step: the repository root is the site.

- `index.html` — the page (design and copy unchanged from the original single-file version)
- `assets/` — logo, favicon, hero image, social preview image, web fonts, `app.js` (menu, dialogs, demos, project brief)
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`
- `vercel.json` — security headers and caching

The project brief form works entirely in the browser: visitors can copy or download their brief, nothing is sent. Add a contact address or form endpoint here once one exists.

Run locally: `npx serve .` and open http://localhost:3000.

Fonts: DM Sans, DM Mono and Manrope, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
