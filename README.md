# Ciejay Fortu: Portfolio

Personal portfolio built with Next.js 16, React 19, Tailwind CSS 4 and Three.js.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000.

## Edit content

Edit the bio, projects, skills, timeline and typing challenge in `lib/content.ts`. The certificate collections are in `lib/internship.ts`, with images in `public/certs/`.

- **Résumé.** The original download is `public/resume.pdf`. When replacing it, also render the page into `public/resume.webp` for the 3D preview and update the matching HTML in `app/resume/web/page.tsx`. The current PDF is a single A4 image.
- **Project screenshots:** go in `public/projects/`. `cropTop` and `cropRight` hide browser bars and scrollbars in pixels.
- **Colours:** the theme tokens are at the top of `app/globals.css` (`--accent`, `--good`, `--bad` and `--soft`, for both themes).

## What's on the page

- A hanging ID card: drag it, let go, and it swings back. Click it to flip it.
- A Three.js keyboard slides into Skills as you scroll. Tap a key, press its printed shortcut (`123456`, `QWERTY`, `ASDFGH`, `ZXCVBN`) or choose a group to highlight it. Browsers without WebGL 2 get an interactive button grid.
- Select the SignSpeak-SafeCheck phone to lift it into view. Move the pointer to tilt, tap or swipe to browse, and press Escape to return it. The sign-in and FSL screens use screenshots. The student, parent and notification views use fictional records in `components/AppPreview.tsx`.
- The certificate gallery groups AWS courses separately. Enlarge a preview and use the left and right arrows to browse.
- A typing challenge: the exact 25 words of my Monkeytype personal best. The ghost caret replays that run keystroke for keystroke (timing read from the screen recording at 60 fps, stored in `typingRecord.replay`).
- Mechanical key sounds start on a keypress. Use the Sound button in Skills to mute them.
- Tilt the résumé at `/resume`, zoom with the buttons, mouse wheel or pinch, and drag to pan. Select the percentage to reset. The viewer also offers selectable text at `/resume/web` and a PDF download in either mode.
- Light and dark mode follow the system theme until you pick one. A branching wave reveals the new theme.
- Respects "reduce motion".

## Deploy

Import the repository on Vercel; no settings or environment variables are needed.
