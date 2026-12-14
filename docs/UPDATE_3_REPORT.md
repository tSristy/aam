# Update 3 — New website design

Applies on top of Update 2 (commit `0b9c1dc`).

## What changed

**Public website** — rebuilt from the Google AI Studio design (white and slate
surfaces, blue `#1D4ED8` accents, navy bands, Outfit headings, Plus Jakarta Sans
text, JetBrains Mono numbers).

| Page | Notes |
|---|---|
| Home | Full-width photo banner with title over it; quick actions; Top News; Core Initiatives switcher; Welfare Activities (with relief event dates); Donation & Zakat; Join Our Program (date + place from Event Management) with latest moments; Our Story |
| About | Hero with key figures; How it began + memorial; mission/vision/values; milestone year switcher; registration (real certificate thumbnail) and publication; searchable team directory; partners; looking ahead |
| Our Work | Impact numbers; programme explorer; filterable year-by-year timeline; districts with a schematic map; call to action |
| Programme pages | Design layout **plus** Next date, How it works and Stories (kept, as agreed) |
| News, Top News, Moments | Programme filters (`?topic=healthcare` etc.), pagination, new detail pages with photo viewer |
| Appointment, Volunteer | Same fields and behaviour as before (Patient ID, server-set date, photo upload), new design |
| Contact | Working message form (see below), offices, registration |

Everything shown comes from the admin panel (Website Pages, Impact Numbers,
Timeline, Events, Articles, Moments, Page Images). No AI-generated photos and no
invented text from the design were used. Where no photo has been uploaded yet, a
bundled photo from the old site is shown.

**Contact messages** — the Contact page form now saves messages. Super Admins
read them in the admin panel under **Messages** (unread marker, filters, call /
reply by email, delete). Nothing is emailed. Regular admins cannot see or call
these endpoints (`messages.manage`). Rate limit and honeypot as for the other
forms.

**Donate popup** — rebuilt; shows the City Bank account with copy buttons. It
no longer has scrollbars or extra space on any screen size.

**New page image slots** (admin → Image Management): *About: mission, vision &
values photo* and *Appointment & volunteer pages photo*.

## Technical notes

- Tailwind CSS v4 (`@tailwindcss/postcss`), loaded only by the public layout
  (`src/styles/site.css`). MUI/Emotion (`ThemeRegistry`) moved into the admin
  layout, so the public pages no longer ship MUI.
- Fonts are self-hosted from npm (`@fontsource-variable/outfit`,
  `@fontsource-variable/plus-jakarta-sans`, `@fontsource/jetbrains-mono`).
- Icons: `lucide-react`.
- New code: `src/components/site/**`, `src/lib/site-data.js`,
  `src/lib/program-images.js`, `src/lib/donate.js`.
- Removed: old MUI public components (`src/page/**`, `src/components/public/**`,
  `src/assets/{Banner,Card,Button,Text,Header,Footer,Modal}`).
- New table `contact_messages` is created automatically on start (no data is
  changed in existing tables).

## Checks

- Backend `npm test`: 31/31 pass (new test: contact messages, permissions).
- `next build` succeeds; ESLint 0 errors, 0 warnings.
- Browser test: donate popup, initiative switcher, appointment (validation +
  Patient ID), volunteer, contact message → visible in admin Messages; regular
  admin has no Messages link. No horizontal scrolling at 390 px on any page.

## Install

```powershell
cd D:\Project\AamFoundation
git am (Get-ChildItem ..\aam-update-3\0*.patch | Sort-Object Name).FullName
cd frontend; npm install
cd ..\backend; npm install   # no new packages, safe to run
```

Restart the backend (creates the `contact_messages` table), then the frontend.

## Worth knowing

- The automatic Join Our Program date is the first Friday of the *current*
  month (as specified), so after it passes the site shows it as
  "(already held)". It could instead move to next month's first Friday.
- The homepage photo gallery slot is no longer shown; the homepage shows the
  latest Moments instead, as in the design.

---

# Update 4 — Admin panel restyle

Applies on top of Update 3.

- **Look:** the admin now matches the website (navy sidebar, blue buttons,
  Plus Jakarta Sans text, Outfit headings). The wide letter spacing on every
  label and table cell is gone.
- **Sidebar:** grouped as Overview, Records (Patients, Volunteers, Messages with
  an unread count), Website content, Website pages and Account.
- **Dashboard:** registered today (vs yesterday), last 7 days, all records,
  unread messages and volunteers; a 14-day registrations chart; latest
  registrations; programme dates that have passed or have no date; latest
  unread messages; page photos still to upload; top departments. Each person
  only sees the parts their role allows.
- **Image Management:** the homepage gallery (16 images) and the Moments
  banner are no longer listed, because the new design doesn't use them.
  Images already uploaded there are not deleted.

Checks: backend tests 31/31, `next build` OK, ESLint clean; dashboard checked
in the browser as Super Admin and as regular Admin.
