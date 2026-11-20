# AAM Foundation — Full-stack upgrade: implementation report

Branch: `feature/full-stack-redesign` · Base: `692d4b7 first commit`

## 1. What was found in the existing project

| Area | Finding |
|---|---|
| Backend | Express 4, Sequelize 6, MySQL/MariaDB (utf8mb4), JWT Bearer auth, multer + sharp (WebP). Kept. |
| Frontend | Next.js 16 App Router, React 19, MUI 7, Emotion SSR registry. Kept. |
| Tables | Only `admins` and `content_posts`. |
| Working | Article/moment CRUD (single cover image), admin login, SEO (metadata, JSON-LD, sitemap). All preserved. |
| Not working | Patient modal and volunteer modal only `console.log`ged; no backend existed. No departments config. |
| Bugs fixed | (1) Backend served uploads only at `/api/uploads`, while the API and the Next rewrite used `/uploads` → images 404 unless a proxy covered it. Both paths are now served. (2) In production `sync()` never adds columns, so schema changes would silently not apply → replaced with versioned migrations. (3) `admin@super` failed the `isEmail` validator. (4) The article Category used an Autocomplete with a clear "x" → now a proper Select with placeholder. |
| Dead code removed | `MomentsData.jsx`, `NewsData.jsx` (unused), `UpComingFriday.jsx` (replaced by Event Management), `PatientDetailsModal.jsx` (replaced by `/appointment`), old `ContentEditor.jsx` / `ContentList.jsx`. |

## 2. Architecture decisions

- **Migrations, not ALTER-sync.** `backend/migrations/` holds ordered, idempotent migrations recorded in `schema_migrations`. Start-up order: schema migrations → `sync()` (creates *new* tables only) → data migrations. A database backup (`mysqldump`, or a JSON export if mysqldump is missing) is written to `backend/db-backups/` before the first pending migration. Everything is additive: no column or row is dropped. `display_section`, `tag`, `excerpt`, `cover_image` remain and are back-filled/mirrored.
- **Auth stays Bearer-JWT** (API and site may be on different origins, so cookies would need extra CSRF/SameSite infrastructure). Hardened: tokens expire after 12 h, carry `token_version`; the admin is **re-loaded from the DB on every request** (disabled/deleted accounts and role changes apply immediately; password change revokes all other sessions); login rate limiting; constant-time failure path; `?next=` redirect is restricted to `/admin` paths.
- **One permission map** (`backend/config/permissions.js`) enforced by middleware; event title/location rules are enforced **per field** in the controller, so a regular Admin calling the API directly gets `403`.
- **Images.** Every upload is decoded by sharp (real type check, not just MIME), auto-rotated, resized to ≤1920 px and stored as WebP in `uploads/server/` with 480w/960w variants. The API returns same-origin `/uploads/...` URLs plus `srcset`; the frontend uses `loading="lazy"`, `srcset/sizes`, and `fetchpriority="high"` only for the banner.
- **Static images** are migrated by a script into managed *slots* (`site_images`). Pages fall back to the bundled file until the slot has an image, so nothing breaks during rollout. Logos/icons/SVGs stay in the frontend.
- **Rich text:** Tiptap 3. HTML is sanitised server-side on write *and* on read (allow-list: headings, lists, links with safe schemes, alignment only). Legacy plain-text bodies are rendered as paragraphs.
- **Timezone:** timestamps stored in UTC; "first Friday" and "today" are computed in `Asia/Dhaka` (`APP_TIMEZONE`), and all dates are displayed in Dhaka time regardless of the viewer's device.

## 3. Database

### New tables
| Table | Purpose | Key points |
|---|---|---|
| `patients` | One row per appointment | `id` auto-increment PK = Patient ID (shown as `P-000123`). **No unique constraint** on mobile/name/anything. Indexes: `mobile`, `name`, `(department, registered_at)`, `registered_at`. `registered_at` set by the server. `source` = website/admin. |
| `volunteers` | Volunteer registrations | name, phone, nid, `photo_path`, `status` (new/contacted/active/inactive), notes. |
| `events` | The 3 managed activities | `event_key` UNIQUE (join_program, winter_clothing, flood_relief), title, `event_date`, `date_mode` (auto/manual/none), location, `updated_by` → admins. |
| `content_images` | Multiple images per article/moment | FK `post_id` → content_posts (CASCADE), `file_path`, `legacy_path`, width/height/size, `sort_order`. |
| `content_tags` | Multiple tags | UNIQUE `(post_id, name)`, index `name`. |
| `content_placements` | Food / Clothing / Social Works | UNIQUE `(post_id, placement)`, index `placement`. |
| `site_images` | Managed page images (banners, gallery…) | `slot`, `file_path`, `legacy_path` (original frontend path), `sort_order`. |
| `schema_migrations` | Applied migrations | |

### Modified tables (additive)
- `admins`: + `username` (UNIQUE), `token_version`, `is_active`, `last_login_at`; `email` now nullable.
- `content_posts`: + `is_top_news`, `moment_date` (DATE), `published_at`; new indexes `(type,status,published_at)`, `(type,is_top_news,status)`.

### Migrations (`backend/migrations/`)
| Name | Phase | Does |
|---|---|---|
| 001-admin-auth-columns | schema | admin columns above |
| 002-content-post-columns | schema | content columns + indexes |
| 003-backfill-content | data | `top_headline` → Top News; `published_at = created_at`; legacy tag → `content_tags`; plain-text bodies → paragraphs; excerpts regenerated; each legacy cover image copied into `uploads/server/` (+variants) and registered in `content_images` with `legacy_path`. Originals are **left in place** so old URLs still work. |
| 004-seed-events | data | three default events (Join Our Program defaults to automatic first Friday) |

Tested against a snapshot of the old schema with real legacy rows: backup written, all four migrations applied, every row and image preserved.

## 4. API (new and changed)

Auth header: `Authorization: Bearer <token>`. Errors: `{ message, errors?: { field: msg } }`. Lists return `{ data: [...], meta: { page, limit, total, total_pages } }`.
Roles: **SA** = Super Admin, **A** = Admin, **Public** = no auth.

### Auth & accounts
| Method | Endpoint | Role | Request → Response |
|---|---|---|---|
| POST | `/api/auth/login` | Public (rate-limited) | `{identifier, password}` (`email` still accepted) → `{token, admin}` |
| GET | `/api/auth/me` | SA, A | → `{admin: {id,name,username,email,role,permissions[]}}` |
| POST | `/api/auth/logout` | SA, A | → `{message}` |
| POST | `/api/auth/change-password` | SA, A | `{current_password, new_password}` → new `{token, admin}`; other sessions revoked |
| GET | `/api/auth/admins` | SA | administrator list |
| PUT | `/api/auth/admins/:id/password` | SA | `{new_password}` (regular admins only) |
| PUT | `/api/auth/admins/:id/active` | SA | `{is_active}` |

### Patients
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/api/departments` | Public | `{data: [..], timezone}` from `backend/config/departments.js` |
| POST | `/api/patients` | Public (rate-limited, honeypot) | `{name, mobile, address, age, department}` → `{data:{patient_id, registered_at, department}}`. **Always inserts.** Any client date is ignored. |
| GET | `/api/admin/patients` | SA, A | `?search=` (name OR mobile OR `P-000123`, one field) `&department=&sort=registered_at|name|id|age&order=asc|desc&page=&limit=` |
| POST | `/api/admin/patients` | SA, A | create (source = admin) |
| GET | `/api/admin/patients/:id` | SA, A | + `visits_with_same_mobile` |
| PUT | `/api/admin/patients/:id` | SA, A | partial update; `registered_at` not editable |
| DELETE | `/api/admin/patients/:id` | SA, A | |

### Volunteers
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| POST | `/api/volunteers` | Public (rate-limited) | multipart: `name, phone, nid, photo?` |
| GET | `/api/admin/volunteers` | SA | `?search=&status=&sort=&order=&page=&limit=` |
| GET/PUT/DELETE | `/api/admin/volunteers/:id` | SA | PUT multipart: fields, `status`, `notes`, `photo?`, `remove_photo?` |

### Events
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/api/events` | Public | `{data: {join_program: {title, location, date_mode, manual_date, effective_date, date_is_automatic}, ...}}` |
| GET | `/api/admin/events` | SA, A | + `abilities {edit_date, edit_title, edit_location}` |
| PUT | `/api/admin/events/:key` | SA (all fields), A (date only) | `{title?, location?, date_mode?: auto|manual|none, event_date?: YYYY-MM-DD}`. A changed title/location from an Admin → **403**. `auto` only for join_program. |

### Content (articles & moments)
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/api/content` | Public | `?type=news|moment&top_news=1&placement=food_distribution|clothing_distribution|social_works&tag=&category=&page=&limit=`. News: newest `published_at` first. List items omit the body. Each item: `images[] {id,url,thumb_url,srcset,width,height,sort_order}`, `tags[]`, `placements[]`, `is_top_news`, `excerpt`, `year`… |
| GET | `/api/content/:idOrSlug` | Public | + sanitised `content` HTML |
| GET | `/api/admin/content` | SA | `?type=` required, `&search=&status=&top_news=&placement=&page=` |
| GET | `/api/admin/content/:id` | SA | |
| POST | `/api/admin/content` | SA | multipart. News: `title, category, source, content (HTML), tags (JSON array), placements (JSON array), is_top_news, status, images[]`. Moment: `location, moment_date, title?, category?, status, images[]` (≥1 image). |
| PUT | `/api/admin/content/:id` | SA | same + `image_order` JSON e.g. `["existing:12","new:0","existing:7"]` — unlisted existing images are deleted, new ones inserted at their position. Slug never changes. |
| DELETE | `/api/admin/content/:id` | SA | removes rows and files |

### Site images & dashboard
| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/api/site-images` | Public | `{data: {"home.banner": [img], "home.gallery": [...]}}` |
| GET | `/api/admin/site-images` | SA | all slots |
| POST | `/api/admin/site-images/:slot` | SA | multipart `images[]` (single slots replace, gallery appends) |
| PUT | `/api/admin/site-images/:slot/order` | SA | `{order: [id,...]}` |
| DELETE | `/api/admin/site-images/image/:id` | SA | page falls back to built-in image |
| GET | `/api/admin/dashboard` | SA, A | only the figures the role may see |

Uploads: JPG/PNG/WEBP only (MIME filter **and** sharp decode), ≤15 MB each (`IMAGE_UPLOAD_MAX_MB`), ≤20 per request (`IMAGE_MAX_FILES`). The permission check runs **before** multer reads the body.

## 5. Image inventory (frontend → backend storage)

Produced by `npm run images:migrate-static`. The new file names below are from the test run — names are timestamped, so your run produces different names; the script writes the exact mapping to `backend/reports/image-migration-<timestamp>.json`. Public URL = `/uploads/server/<file>` (+ `-480w.webp` / `-960w.webp` variants).

| # | Image filename | Current location | Display location | Image type | New location (backend storage) | Original → optimised |
|---|---|---|---|---|---|---|
| 1 | DSC04953.jpg | `frontend/src/img/Embaded/DSC04953.jpg` | Home — Homepage banner | banner | `backend/uploads/server/1795208036366-961194581ae4-dsc04953.webp` | 6.3 MB → 196 KB |
| 2 | 1.jpg | `frontend/src/img/Embaded/1.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208037595-f503cd297ad1-1.webp` | 6.6 MB → 149 KB |
| 3 | 2.jpg | `frontend/src/img/Embaded/2.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208038953-fa8496f78611-2.webp` | 5.1 MB → 98 KB |
| 4 | 3.jpg | `frontend/src/img/Embaded/3.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208040018-c8b3c6782150-3.webp` | 2.4 MB → 173 KB |
| 5 | 4.jpg | `frontend/src/img/Embaded/4.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208041096-dc2b76f9f384-4.webp` | 4.4 MB → 161 KB |
| 6 | 5.jpg | `frontend/src/img/Embaded/5.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208042241-1ec6459c604c-5.webp` | 8.7 MB → 282 KB |
| 7 | 6.jpg | `frontend/src/img/Embaded/6.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208044341-5c5b92e1b384-6.webp` | 8.7 MB → 252 KB |
| 8 | 7.jpg | `frontend/src/img/Embaded/7.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208046780-f30fc0d974ad-7.webp` | 5.7 MB → 121 KB |
| 9 | 8.jpg | `frontend/src/img/Embaded/8.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208048399-8534736bec05-8.webp` | 4.3 MB → 100 KB |
| 10 | 9.jpg | `frontend/src/img/Embaded/9.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208049695-239d553466a9-9.webp` | 10.5 MB → 313 KB |
| 11 | 10.jpg | `frontend/src/img/Embaded/10.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208051771-26b74f07bd6e-10.webp` | 5.3 MB → 113 KB |
| 12 | 11.jpg | `frontend/src/img/Embaded/11.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208053020-d57ff2e0d44d-11.webp` | 1.7 MB → 97 KB |
| 13 | 12.jpg | `frontend/src/img/Embaded/12.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208054331-2d18ce2311db-12.webp` | 9.1 MB → 278 KB |
| 14 | 13.jpg | `frontend/src/img/Embaded/13.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208056272-012ddacca464-13.webp` | 5.6 MB → 262 KB |
| 15 | 14.jpg | `frontend/src/img/Embaded/14.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208057682-f9c536fa2758-14.webp` | 7.6 MB → 249 KB |
| 16 | 15.jpg | `frontend/src/img/Embaded/15.jpg` | Home — Homepage "Join our program" gallery | gallery | `backend/uploads/server/1795208059974-bb05981ec69b-15.webp` | 4.0 MB → 161 KB |
| 17 | 15.jpg | `frontend/src/img/Embaded/15.jpg` | Home — Welfare: Visually Impaired Support | content | `backend/uploads/server/1795208061307-52effde83f75-15.webp` | 4.0 MB → 161 KB |
| 18 | 12.jpg | `frontend/src/img/Embaded/12.jpg` | Home — Welfare: Flood & Disaster Relief | content | `backend/uploads/server/1795208062936-7c538f572af4-12.webp` | 9.1 MB → 278 KB |
| 19 | 5.jpg | `frontend/src/img/Embaded/5.jpg` | Home — Welfare: Winter Clothing | content | `backend/uploads/server/1795208064843-b927490b9630-5.webp` | 8.7 MB → 282 KB |
| 20 | dada.png | `frontend/src/img/Embaded/dada.png` | Home — Our Story portrait | content | `backend/uploads/server/1795208066685-11b7f931b5cd-dada.webp` | 1.2 MB → 64 KB |
| 21 | 9.jpg | `frontend/src/img/Embaded/9.jpg` | About — About page banner | banner | `backend/uploads/server/1795208067384-8930be17d338-9.webp` | 10.5 MB → 313 KB |
| 22 | dada.png | `frontend/src/img/Embaded/dada.png` | About — About: founder portrait | content | `backend/uploads/server/1795208069305-d6d7f8cc364b-dada.webp` | 1.2 MB → 64 KB |
| 23 | family.png | `frontend/src/img/Embaded/family.png` | About — About: family photo | content | `backend/uploads/server/1795208069962-24c41a527479-family.webp` | 0.7 MB → 67 KB |
| 24 | 12.jpg | `frontend/src/img/Embaded/12.jpg` | Community — Community page banner | banner | `backend/uploads/server/1795208070333-0b96635098f2-12.webp` | 9.1 MB → 278 KB |
| 25 | family.png | `frontend/src/img/Embaded/family.png` | Moments — Moments page banner | banner | `backend/uploads/server/1795208072194-1646f2c0c9bc-family.webp` | 0.7 MB → 67 KB |
| 26 | 4.jpg | `frontend/src/img/Embaded/4.jpg` | Contact — Contact page banner | banner | `backend/uploads/server/1795208072593-a804107a6304-4.webp` | 4.4 MB → 161 KB |


Legacy article/moment uploads (`backend/uploads/<file>`) are migrated by migration 003 into `uploads/server/` and recorded in `content_images.legacy_path`; originals stay in place.

**Kept in the frontend (genuine static design assets):** `src/img/logo/logo.svg`, `public/aamf-logo.svg`, `src/app/icon.svg`, Bengali font files. `Blinds.png`, `certificate.png`, `dadadadi.png`, `16.jpg` are not displayed anywhere, so they were not migrated. The bundled photos remain as fallbacks; delete `frontend/src/img/Embaded/*.jpg|png` only after verifying the migrated images in production (the fallbacks would then need removing from the imports too).

## 6. Setup and deployment

```bash
# Backend
cd backend
cp .env.example .env          # fill in DB_*, JWT_SECRET (32+ chars), CLIENT_URL, PUBLIC_BASE_URL
npm install
npm run db:backup             # optional manual backup
npm run migrate               # backup + migrations (also run automatically on start)
SEED_SUPER_ADMIN_USERNAME='admin@super' SEED_SUPER_ADMIN_PASSWORD='…' \
SEED_ADMIN_USERNAME='admin' SEED_ADMIN_PASSWORD='…' npm run seed:admins
npm run images:migrate-static # copy the bundled photos into uploads/server
npm start

# Frontend
cd ../frontend
npm install
# .env.local: API_BASE_URL, NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_SITE_URL (and optional NEXT_PUBLIC_MEDIA_BASE_URL)
npm run build && npm start
```

### Administrator accounts
Run `npm run seed:admins` once with the four `SEED_*` variables set (in the shell or temporarily in `.env`), using the credentials you specified for the Super Admin (`admin@super`) and Admin (`admin`). Passwords are bcrypt-hashed (cost 12); nothing is stored in source code. Existing accounts are not overwritten unless `--reset-passwords` is passed. Then remove the `SEED_*_PASSWORD` values and have both administrators change their password under **Settings**.

> ⚠️ The requested passwords (9–10 characters, dictionary-like) are weak for an internet-facing panel holding patient data. The minimum length was lowered to 8 so they work, but please change them after the first sign-in.

### Environment variables
Backend (new): `JWT_EXPIRES_IN` (12h), `LOGIN_RATE_LIMIT` (10 / 15 min), `PUBLIC_FORM_RATE_LIMIT` (20 / 10 min), `SEED_SUPER_ADMIN_USERNAME/_PASSWORD/_NAME`, `SEED_ADMIN_USERNAME/_PASSWORD/_NAME`, `DB_AUTO_MIGRATE` (true), `DB_BACKUP_BEFORE_MIGRATE` (true), `MYSQLDUMP_PATH`, `DB_SYNC_ALTER` (false, dev only), `APP_TIMEZONE` (Asia/Dhaka), `IMAGE_MAX_FILES` (20). Changed: `DEFAULT_ADMIN_PASSWORD` minimum is now 8.
Frontend: none new.
Ensure `backend/uploads/` and `backend/db-backups/` are on persistent, backed-up storage (both are git-ignored).

## 7. Testing report

Environment: MariaDB 10.11, Node 22, production `next build` + `next start`, real Chrome via Playwright.

**Automated — `cd backend && npm test`** (API tests need `TEST_API_URL`, `TEST_SUPER_USER/PASS`, `TEST_ADMIN_USER/PASS`, `TEST_IMAGE`): **27/27 passing.**
- Unit (9): first-Friday maths incl. the Dhaka/UTC month boundary; start-of-day in Dhaka; excerpt (HTML stripped, ≤200 chars, whole words, ellipsis only when truncated); sanitiser strips `<script>`, `on*`, `javascript:`, `<img>`; BD mobile normalisation; permission map.
- End-to-end (18): both logins + wrong password; forged/missing token → 401; **same mobile twice → two records with different Patient IDs**; client-sent date ignored; validation errors; search by mobile & name returns all visits; department filter; sort + pagination; regular admin edit/delete; volunteer public submit with photo, super-admin manage, regular admin → 403; events auto first Friday, manual override persists, regular admin date OK / title & location → **403 via raw API**; article with rich text, tags, 2 placements, Top News, 2 images; regular admin create/list/delete → 403; public Top News & placement filters, newest-first; reorder/insert/remove images, excerpt recalculated, slug stable, image URL served; moment with custom location and date → year, ≥1 image rule; PHP file and fake JPEG rejected; site images/admin accounts super-admin only; dashboard role filtering; regression for the auto-date bug below; cleanup (no orphan files — file count verified).

**Migration:** run on a snapshot of the old schema with legacy rows and images — backup created, all data and images preserved, legacy URLs still served.

**Browser (Playwright, 1440×900 and 390×844):** homepage, header alignment, Donate modal + copy, footer, News, Top News, Community + sections + See More, Moments + detail + lightbox, article detail; appointment validation + successful submit; volunteer modal submit; admin login, dashboard, patients (search), detail, volunteers, events (super vs regular), articles list/new/edit (editor toolbar), moments edit, image management, settings, delete confirmation; mobile homepage, appointment, admin dashboard and patients. **No console or page errors** in the final run.

**Builds:** `next build` succeeds. ESLint: all issues in new/changed code fixed; 10 pre-existing errors remain in untouched files (`CommunityPage.jsx` static-components, unescaped quotes in `CommunityPage.jsx`/`CommunityAboutPage.jsx`) — down from 18 on the original code.

**Bug found and fixed during testing:** the admin dashboard/events list showed "2 January 1970" for the automatic date (`Array.map` passed the index as the "now" argument). Fixed and covered by a test.

### Remaining notes / not done
- **"First Friday of the current month" can be in the past** (e.g. on 21 Nov it shows 6 Nov). This follows the specification literally; if you'd prefer "next upcoming first Friday", it's a one-line change in `backend/controllers/event.controller.js`.
- Social media icons in the footer have no URLs in the original code (`FooterData.jsx`); they render as icons until URLs are added.
- Rate limiting is in-memory (per process). Behind a load balancer or PM2 cluster, use a shared store.
- Not tested on real iOS/Android devices or Safari — only Chrome desktop and mobile emulation.
- Production deployment, real DB credentials and the real uploads folder were not available here; run `npm run migrate` (it backs up first) and `npm run images:migrate-static` on the server.
- Volunteer creation from the admin panel was not in scope (view/search/edit/delete only).

## 8. Changed files
See `docs/CHANGED_FILES.txt` and the patch files in `patches/`.
