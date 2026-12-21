# Maciej Cieszyński · Portfolio

My personal portfolio, built with React, TypeScript and Vite.

## Features

- English and Polish, with Polish as the default for Polish-language browsers
- Light and dark themes
- Shared-element transitions between project cards and project pages, using the View Transitions API
- Skills and technologies bento grid, where each technology links to the projects that use it
- Contact form backed by a Netlify Function and Resend
- Prerendered pages: the homepage, the project list and every project page ship with their full text in the HTML, plus route-specific metadata and social previews
- Support for the operating system’s reduced-motion preference

## Development

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Other scripts:

```sh
npm run lint     # lint with oxlint
npm run build    # type-check and build to dist/
npm run preview  # preview the production build
```

## Deployment

The site is built for Netlify and publishes from `dist/`. The build writes HTML for the homepage, the project list and each project page, then renders the React app into each file (`scripts/prerender.mjs`). The prerendered text is English. In the browser, the page is hydrated for English visitors and re-rendered in Polish for Polish ones. Project URLs use trailing slashes. On another static host, serve directory indexes and use the generated `404.html` for missing URLs.

Canonical URLs, social image URLs and the sitemap use the Netlify site’s primary URL. Set `VITE_SITE_URL` to override it or to build on another host.

## Contact form

The form posts to `/api/contact`, served by `netlify/functions/contact.mjs`. It needs these environment variables:

| Variable | Description |
| --- | --- |
| `RESEND_API_KEY` | A sending-only Resend API key |
| `CONTACT_FROM` | Sender address, on a domain verified in Resend |
| `CONTACT_TO` | Address that receives the messages |

Set them in Netlify for production. For local testing, put them in a `.env` file (gitignored) and run `npx netlify-cli dev`.

## Content

- **Profile and links:** `src/data/profile.ts`
- **Interface copy and bio:** `src/data/content.en.json` and `src/data/content.pl.json`
- **Projects:** `src/data/projects.en.json` and `src/data/projects.pl.json`. Keep IDs matching in both files. Projects are sorted by completion month, except SBG Funding, which is pinned first (`pinnedFirstId` in `projects.ts`) and featured on the homepage. URL slugs come from the English image filenames.
- **Technologies:** `src/data/technologies.ts`. Logos are in `public/technology-logos`, with sources listed in `src/data/technology-logos.json`.
- **Colors and styles:** CSS variables in `src/index.css`
