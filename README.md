# Maciej Cieszyński · Portfolio

A React and TypeScript portfolio built with Vite. The homepage, archive and project details share the same bilingual project collection.

## Development

Use Node.js 20.19+ or 22.12+.

If zsh reports `command not found: npm` and Node is installed through nvm, load nvm and select your installed Node version. On this machine, that version is 26.14.0.

```sh
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm use 26
```

```sh
npm ci
npm run dev
npm run lint
npm exec tsc -- -b
npm run build
npm run preview
```

## Deployment

Publish `dist/` on Netlify after running `npm run build`. The build generates `_redirects` from the portfolio’s project list so that the archive and each project load on direct visits. Netlify serves existing files and uses the generated `404.html` for missing URLs. The 404 document loads the interactive React page at the requested URL. On another static host, configure equivalent rewrites for the known pages and serve `404.html` with HTTP 404 for misses.

Set `VITE_SITE_URL` to the canonical production origin before building. Vite generates `sitemap.xml` and an absolute Open Graph image URL when this value is present. Add the absolute sitemap URL to `public/robots.txt` or submit it to your search console. Project-specific titles and descriptions update in the browser. Hosts that need per-project social share cards should prerender those routes.

## Contact email

The contact form posts to `/api/contact`, served by the function in `netlify/functions/contact.mjs`. For local testing, run `npx netlify-cli dev` with these settings in a local `.env` file. On Netlify, set them as function environment variables.

```dotenv
RESEND_API_KEY=
CONTACT_FROM=onboarding@resend.dev
CONTACT_TO=maciejcieszyn1@gmail.com
```

Use a fresh sending-only Resend key. The onboarding sender requires the recipient to match the email on your Resend account. For production, set `CONTACT_FROM` to an address on your verified sending domain. If deploying to another host, route `/api/contact` to an equivalent server function.

## Content

- Update your name, bio, public email, social URLs and résumé URL in `src/data/profile.ts`. Set the contact form recipient separately through `CONTACT_TO`.
- Edit `src/data/content.en.json` and `src/data/content.pl.json` to update interface copy and bio. The PL / EN toggle remembers the selected language in the browser.
- Edit the featured project IDs in `src/data/projects.ts` to change which projects appear on the homepage. Projects are ordered by completion month, newest first. Update archive content in `src/data/projects.en.json` and `src/data/projects.pl.json`. Keep matching project IDs in both files. Routes use the English image filenames as stable slugs.
- Edit `src/data/technologies.ts` to update technology rows. Logo files are in `public/technology-logos`, and `src/data/technology-logos.json` records their sources. Technologies newly added to project data appear automatically if they are missing from the groups.
- Edit the CSS variables and font stack in `src/index.css` to customize the palette, typography and spacing.

## Interaction

The gallery uses CSS perspective and React state. Drag, swipe, previous and next controls, pagination, and arrow keys update the same active project. The center preview opens its case study. The layout and route transitions honor the operating system’s reduced-motion preference.

The npm registry was unavailable during implementation. The site currently uses local navigation, SVG icons and CSS transitions. React Router, Tailwind, React Bits WebGL, Motion, Lucide and Simple Icons are pending integration.
