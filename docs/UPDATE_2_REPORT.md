# AAM Foundation — Update 2: Our Work, About, programme pages and admin-managed content

Applies on top of the first delivery (`c716647`). Based on the completed website questionnaire (Nov 2026).

## What changed

### Fixes
- **Donate popup:** removed the extra space and the three scrollbars. Cause: a hidden screen-reader box used MUI `width: 1`, which means 100% (not 1px), and the site-wide 2px letter-spacing made rows wider than the popup. The same `width: 1` mistake on the appointment form's hidden anti-spam field was fixed too.
- **Homepage, Join Our Program:** back to two separate full-width sections, with the event title, date and location on top and the original scrolling gallery below.
- **Community page:** removed. `/community` and `/community/*` redirect permanently (308) to `/our-work`, which preserves search rankings.
- **Founding year:** 2005 everywhere (banner, footer, social preview image, structured data). Registration with the Department of Social Services in 2007 is shown on About.
- **Phone:** 01761102062 everywhere.

### New public pages
| Page | Content |
|---|---|
| `/about` (rebuilt) | Founding story, founder tribute (Amzad Ali Miah), mission / vision / values, milestones, government registration + certificate, *Shasthyo Kotha* publication, the people behind AAMF (initials until photos are uploaded), partners, long-term vision |
| `/our-work` (new, replaces Community in the menu) | Impact numbers, programme cards, full year-by-year timeline, areas served by district, call to action |
| `/our-work/healthcare`, `/our-work/free-eye-operations`, `/our-work/relief-and-welfare` | What we do, key facts, programme numbers, next date (from Event Management), how it works, programme timeline, photos (programme photos + Moments assigned to the programme), stories (articles assigned to the programme), other programmes |
| `/volunteer` (new) | Volunteer registration with the same layout and form design as `/appointment`. The homepage volunteer buttons link here; the old popup was removed |
| `/contact` | Phone, email and both offices come from Foundation Info |

The homepage welfare cards now show **5,000+ families helped** and **600+ families last year** from Impact Numbers (they previously said "30k" and "50k").

### New admin sections (Super Admin only, under "Website Pages")
| Section | Manages |
|---|---|
| Impact Numbers | Headline totals. Optional **automatic counting**: the typed total (e.g. 35,000) plus every patient record created after counting was switched on. Seeded on for "Patients treated" |
| Timeline | One entry per event: year, what happened, numbers, place, programme, up to 6 photos, "milestone" (also shown on About), shown / hidden. **Add new years here** |
| Programmes | The three programme pages: summary, description, start year, frequency, how-it-works steps, partners, up to 12 photos (first = banner). Cannot be created or deleted, only unpublished |
| People | Name, role, group, one-line bio, photo, order, shown / hidden |
| Partners | Name, what they help with, logo, website, order, shown / hidden. Ideal Eyecare is seeded **hidden** until you confirm it |
| Foundation Info | Story, founder tribute, mission / vision / values, registration, areas served, offices, phone, email, social links (icons appear only once a link is set), publication, long-term vision |

The article and moment forms now assign items to the three **programme pages** instead of Food / Clothing / Social Works.

### Patient Records
- **Export to Excel**: downloads `aamf-patient-records-YYYY-MM-DD.xlsx` for the current search, department, date range and sort (up to 100,000 rows, streamed). Available to both admin roles.
- **Date range filter** (from / to, Bangladesh time) next to the department filter.

## Database
- New tables: `impact_stats`, `timeline_entries`, `programs`, `people`, `partners`, `site_settings`, `entity_images` (photos for timeline / programmes / people / partners).
- Migration **005-program-placements** (schema): converts article placements. `food_distribution` and `clothing_distribution` → `relief_welfare`; `social_works` → `healthcare`. Nothing is lost.
- Migration **006-seed-site-content** (data): fills everything from the questionnaire. Each table is seeded only while empty, so admin edits are never overwritten.
- As before, `npm run migrate` (or starting the backend) writes a backup first. Tested on the current database and on a snapshot of the original site.

## New / changed API endpoints
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/api/site` | Public | `{settings, stats, timeline, programs, people, partners}`; published items only; stats carry `display_value` |
| GET / PUT | `/api/admin/site/settings` | SA | JSON; known keys only, validated |
| GET | `/api/admin/site/:resource` | SA | resource = stats \| timeline \| programs \| people \| partners |
| POST | `/api/admin/site/:resource` | SA | multipart; `images[]` + `image_order` like articles (not for programs) |
| PUT | `/api/admin/site/:resource/:id` | SA | multipart, partial |
| DELETE | `/api/admin/site/:resource/:id` | SA | not for programs |
| PUT | `/api/admin/site/:resource/order` | SA | `{order: [id, …]}` |
| GET | `/api/admin/patients/export` | SA, A | `.xlsx`; same filters as the list |
| GET | `/api/admin/patients` | SA, A | new `from` / `to` (YYYY-MM-DD) filters |

New permission `site_content.manage` (Super Admin only). New backend dependency: `exceljs`.

## After applying
```bash
cd backend && npm install && npm run migrate        # backup + migrations 005 and 006
npm run images:migrate-static                       # copies the certificate into the new About slot (empty slots only)
cd ../frontend && npm install && npm run build
```

## Testing
- `npm test` in `backend`: **30/30 passing** (9 unit + 21 end-to-end). New tests: site content access rules for both roles, timeline create with image / validation / delete, programmes cannot be created or deleted, settings validation, automatic patient counting (+1 per new appointment), Excel export (file type, dated file name, filters, 401 without login), date-range filter. The placement tests were updated to the programme names.
- Browser (Chrome, desktop 1440×900, 1280×640, mobile 390×844): About, Our Work, all three programme pages, Contact, Volunteer (submitted), homepage Join Our Program, Donate popup (measured: no horizontal overflow, content does not scroll separately), admin Impact Numbers / Timeline (added and deleted an entry through the UI) / Programmes edit / People / Partners / Foundation Info (saved), Patient Records Excel download, regular Admin blocked from Website Pages. **No console errors.**
- `next build` succeeds; ESLint has 0 errors (3 warnings).

## Still needed from you
- Photos: programme photos (Admin → Programmes), people photos (Admin → People), partner logos (Admin → Partners), timeline photos.
- Confirm Ideal Eyecare Center Hospital, then switch it on in Admin → Partners.
- Facebook / YouTube / LinkedIn links and Google Maps pin links (Admin → Foundation Info).
- Patient stories, whenever you have permission to publish them. Publish each as an article and assign it to its programme.
- Amzad Ali Miah's birth and death years, if you'd like them shown (Admin → Foundation Info).

## Notes
- The Contact page still has its original "Send now" message form, which has never sent anything. It's untouched here; I can connect it to email, or remove it.
- A programme without uploaded photos uses a bundled photo for its banner and card.
