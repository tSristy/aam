# Putting the website online (Namecheap shared hosting, cPanel)

The site runs as two Node.js apps on your hosting:

| Address | What | Folder on the server |
|---|---|---|
| `https://aamfoundation.com` | The website (Next.js) | `~/aamfoundation-web` |
| `https://api.aamfoundation.com` | The API and admin data (Express) | `~/aamfoundation-api` |

Photos uploaded in the admin panel are saved in `~/aamfoundation-api/uploads`.
The MySQL database lives in cPanel.

After the one-time setup below, **every push to the `main` branch on GitHub
builds the website and uploads both apps automatically** (GitHub Actions,
`.github/workflows/deploy.yml`). You can also start it by hand: GitHub → Actions
→ "Deploy to Namecheap" → Run workflow.

---

## 1. One-time setup in cPanel

### 1.1 Domain, subdomain and HTTPS

1. Point the domain to the hosting (Namecheap → Domain List → Manage →
   Nameservers: *Namecheap Web Hosting DNS*).
2. cPanel → **Domains** → Create a new domain: `api.aamfoundation.com`
   (uncheck "Share document root").
3. cPanel → **SSL/TLS Status** → *Run AutoSSL*. Wait until both
   `aamfoundation.com` and `api.aamfoundation.com` show a valid certificate.
4. cPanel → **Domains** → turn on **Force HTTPS Redirect** for both.

### 1.2 Database

1. cPanel → **MySQL® Databases**: create a database (e.g. `cpuser_aamf`), a
   user with a long random password, and add the user to the database with
   **ALL PRIVILEGES**.
2. To move your existing data from your PC: in XAMPP's phpMyAdmin, *Export* the
   `aamf_cms` database (SQL). In cPanel's **phpMyAdmin**, open the new database
   and *Import* that file. (Skip this for an empty start; the tables are
   created on first start.)

### 1.3 The API app

1. cPanel → **Setup Node.js App** → *Create Application*:
   - Node.js version: **22** (or the newest 20+ offered)
   - Application mode: **Production**
   - Application root: `aamfoundation-api`
   - Application URL: `api.aamfoundation.com`
   - Application startup file: `server.js`
2. Add these **environment variables** in the same screen:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `DB_HOST` | `localhost` |
   | `DB_NAME` | your database name |
   | `DB_USER` | your database user |
   | `DB_PASSWORD` | its password |
   | `JWT_SECRET` | 40+ random characters (never reuse your local one) |
   | `CLIENT_URL` | `https://aamfoundation.com,https://www.aamfoundation.com` |
   | `PUBLIC_BASE_URL` | `https://api.aamfoundation.com` |
   | `TRUST_PROXY` | `1` |

3. Save, then upload the code once (section 2) and press **Run NPM Install**.
   Press it again whenever `backend/package.json` changes.
4. Copy your photos: zip `backend/uploads` on your PC, upload it with
   **File Manager** into `aamfoundation-api/`, and *Extract*.
5. Create the admin accounts once: add `SEED_SUPER_ADMIN_USERNAME`,
   `SEED_SUPER_ADMIN_PASSWORD`, `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD` as
   environment variables, choose **Run JS script → seed:admins**, then
   **delete those four variables** again. (Not needed if you imported your
   local database, which already has the accounts.)
6. Check: `https://api.aamfoundation.com/api/health` should answer
   `{"ok":true,"service":"AAMF CMS API"}`.

### 1.4 The website app

1. **Setup Node.js App** → *Create Application*:
   - Node.js version: same as the API
   - Application mode: **Production**
   - Application root: `aamfoundation-web`
   - Application URL: `aamfoundation.com`
   - Application startup file: `server.js`
2. Environment variables:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `API_BASE_URL` | `https://api.aamfoundation.com/api` |

3. **Do not press "Run NPM Install"** for this app: the upload already contains
   everything it needs, including its own `node_modules` folder. Create the app
   *before* the first upload (cPanel refuses to create an app in a folder that
   already has `node_modules`). If cPanel later shows a warning about
   `node_modules` for this app, ignore it: the app does not use cPanel's
   package installer.

### 1.5 `www` → main address

cPanel → File Manager → `public_html` (the folder for aamfoundation.com) →
edit `.htaccess` and add these lines **at the top** (keep the Passenger lines
cPanel added):

```apache
RewriteEngine On
RewriteCond %{HTTP_HOST} ^www\.aamfoundation\.com$ [NC]
RewriteRule ^ https://aamfoundation.com%{REQUEST_URI} [R=301,L]
```

### 1.6 An FTP account for GitHub

cPanel → **FTP Accounts** → create e.g. `deploy@aamfoundation.com` with a
long password and **Directory** set to your home folder (so it can reach both
app folders). Note the FTP server name shown in *Configure FTP Client*.

---

## 2. One-time setup on GitHub

Repository `tSristy/aam` → **Settings → Secrets and variables → Actions**.

**Secrets** (hidden):

| Name | Value |
|---|---|
| `FTP_SERVER` | e.g. `ftp.aamfoundation.com` |
| `FTP_USERNAME` | `deploy@aamfoundation.com` |
| `FTP_PASSWORD` | its password |

**Variables**:

| Name | Value |
|---|---|
| `API_BASE_URL` | `https://api.aamfoundation.com/api` |
| `SITE_URL` | `https://aamfoundation.com` |
| `FTP_FRONTEND_DIR` | `/aamfoundation-web/` |
| `FTP_BACKEND_DIR` | `/aamfoundation-api/` |
| `GOOGLE_SITE_VERIFICATION` | (optional, see section 4) |

Then merge the `feature/full-stack-redesign` branch into `main` (open a pull
request and merge it). The first run uploads everything and takes a few
minutes. Later runs only send changed files.

After the first API upload, go back to cPanel and press **Run NPM Install** for
the API app (section 1.3, step 3), then **Restart** both apps.

---

## 3. Without GitHub Actions (manual upload)

On your PC:

```powershell
cd frontend
copy .env.example .env.production.local   # then edit: use the https:// addresses above
npm ci
npm run build:cpanel
```

Zip the contents of `frontend\deploy\frontend` (including the hidden `.next`
folder), upload to `aamfoundation-web` with File Manager, extract, and
**Restart** the app. For the API, upload the `backend` folder without
`node_modules`, `.env`, `uploads` and `db-backups`, press **Run NPM Install**
and **Restart**.

---

## 4. Search engines (do this on launch day)

The site already has: a title and description on every page, canonical
links, `sitemap.xml` (including every article and moment), `robots.txt`
(admin hidden), social-media preview cards, and organisation data for Google
(name, logo, founding year, address, phone, districts served).

1. **Google Search Console** (search.google.com/search-console): add the
   *Domain* property `aamfoundation.com`. Namecheap → Advanced DNS → add the TXT
   record Google gives you. Then *Sitemaps* → submit
   `https://aamfoundation.com/sitemap.xml`.
2. **Google Business Profile** (business.google.com): create a profile for the
   foundation at the Phulpur office, category *Non-profit organization*, with
   the website, phone and photos. This is what shows the foundation on Google
   Maps and in local searches like "free eye camp Mymensingh".
3. **Bing Webmaster Tools**: *Import from Google Search Console*.
4. Add the Facebook / YouTube addresses in **Admin → Foundation Info**: they
   appear in the footer, and the same addresses should link back to the site.
5. Keep publishing: each article and moment gets its own page in the sitemap.
   Give every article a real photo, a clear title (what, where) and a short
   summary; those become the Google result and the Facebook preview.

---

## 5. Backups

- Photos: download `aamfoundation-api/uploads` now and then (File Manager →
  Compress → Download).
- Database: cPanel **Backup** → *Download a MySQL Database Backup*. The API
  also writes a backup to `aamfoundation-api/db-backups` before it changes
  tables during an update.
