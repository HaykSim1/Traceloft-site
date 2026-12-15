# Traceloft website

Static marketing site for Traceloft (custom AI engineering). No build step: the repository root is the site.

- `index.html` — the page (design and copy unchanged from the original single-file version)
- `assets/` — logo, favicon, hero image, social preview image, web fonts, `app.js` (menu, dialogs, demos, project brief)
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`
- `vercel.json` — security headers and caching

The project brief form works entirely in the browser: visitors can copy or download their brief, nothing is sent. Add a contact address or form endpoint here once one exists.

Run locally: `npx serve .` and open http://localhost:3000.

Fonts: DM Sans, DM Mono and Manrope, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).

## Project brief form

The "Build a project brief" dialog posts the brief to `/api/brief` (a Vercel function in `api/brief.js`), which emails it to the team through [Resend](https://resend.com). The visitor's email is set as reply-to.

Set these environment variables in the Vercel project (Settings → Environment Variables), for Production and Preview:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | API key from the Resend dashboard |
| `BRIEF_TO_EMAIL` | Address that receives briefs. While no domain is verified in Resend, this must be the Resend account's own email. |

Without them the form still builds, copies and downloads the brief, and shows an error if the visitor presses Send.

After `index.html` was generated from the original single-file export, edit `index.html` and `assets/app.js` directly. Bump the `?v=` on the `app.js` script tag when the script changes.
