Vinzpos - Byet.host Deployment Package
=====================================

FILES IN THIS FOLDER
--------------------
1. vinzpos-byethost-upload.zip  -> Extract into: vinzpos.is-best.net/htdocs
2. vinzpos-database.sql         -> Import into MySQL via phpMyAdmin (DO NOT upload to htdocs)
3. DEPLOY-README.txt            -> This file (DO NOT upload to htdocs)

The upload zip contains the latest production build, application code, and
database migrations for POS, inventory, Service Jobs, Services (service types),
Technician jobs/reports, and Cashier Service Billing with printable invoices.

STEP 1 - CREATE THE DATABASE
-----------------------------
In VistaPanel > MySQL Databases:
- Create a database and user.
- Note the exact MySQL host, database name, username, and password.

STEP 2 - IMPORT THE DATABASE
-----------------------------
Open phpMyAdmin, select the new database, and import:
  vinzpos-database.sql

The dump includes all tables required by the current app (33 tables,
including service_jobs, service_job_assignments, service_job_items,
service_types, service_invoices, and service_invoice_items).

STEP 3 - UPLOAD THE APP
-----------------------
Extract vinzpos-byethost-upload.zip into:
  vinzpos.is-best.net/htdocs

After extracting, the folder must look like this:
  vinzpos.is-best.net/htdocs/index.php
  vinzpos.is-best.net/htdocs/.htaccess
  vinzpos.is-best.net/htdocs/build/
  vinzpos.is-best.net/htdocs/images/
  vinzpos.is-best.net/htdocs/favicon*
  vinzpos.is-best.net/htdocs/vinzpos-app/
      app/
      bootstrap/
      config/
      database/
      resources/
      routes/
      storage/
      vendor/
      public/build/
      .env
      .htaccess
      artisan

Do not create an extra /vinzpos or /public folder inside htdocs.
index.php must be directly inside htdocs.

STEP 4 - EDIT .ENV
-------------------
Edit:
  vinzpos.is-best.net/htdocs/vinzpos-app/.env

Replace these four placeholder values with your Byet database details:
  DB_HOST=sqlXXX.byethostX.com
  DB_DATABASE=your_database_name
  DB_USERNAME=your_database_user
  DB_PASSWORD=your_database_password

Check APP_URL:
  APP_URL=https://vinzpos.is-best.net

If your subdomain is spelled differently, change APP_URL to match it exactly.

STEP 5 - PERMISSIONS
--------------------
Make these writable (755 or 775):
  vinzpos.is-best.net/htdocs/vinzpos-app/storage
  vinzpos.is-best.net/htdocs/vinzpos-app/storage/app
  vinzpos.is-best.net/htdocs/vinzpos-app/storage/framework
  vinzpos.is-best.net/htdocs/vinzpos-app/storage/logs
  vinzpos.is-best.net/htdocs/vinzpos-app/bootstrap/cache
  vinzpos.is-best.net/htdocs/storage

STEP 6 - ENABLE SSL
-------------------
Enable the free SSL certificate for vinzpos.is-best.net in VistaPanel.
Wait until HTTPS works before enrolling passkeys.

The root .htaccess already redirects HTTP and www requests to the canonical
https://vinzpos.is-best.net host, and sends HSTS. Enable SSL before switching
DNS/live traffic so visitors are not redirected before HTTPS is ready.

STEP 7 - TEST
-------------
Open:
  https://vinzpos.is-best.net

Seeded admin login:
  Email:    vinzitech@gmail.com
  Password: password

Seeded cashier login:
  cashier@vinzpos.com      / password  (Juan Cruz)

Seeded technician logins:
  technician@vinzpos.com   / password  (Maria Santos)
  technician2@vinzpos.com  / password  (Mark Reyes)
  technician3@vinzpos.com  / password  (Anna Garcia)

CHANGE THE ADMIN PASSWORD IMMEDIATELY.
Delete or disable unused demo accounts and demo data before real use.

STEP 8 - SMOKE TEST THE MODULES
-------------------------------
Admin:
- https://vinzpos.is-best.net/admin/dashboard
- https://vinzpos.is-best.net/admin/service-jobs
- https://vinzpos.is-best.net/admin/services
- https://vinzpos.is-best.net/admin/reports
  (check Service jobs and Service invoices reports; test Excel/PDF export)

Cashier:
- https://vinzpos.is-best.net/cashier/service-billing
  (bill a service job, open an issued invoice, test Print invoice and void)
- https://vinzpos.is-best.net/cashier/reports
  (Service invoices report scoped to the signed-in cashier)

Technician:
- https://vinzpos.is-best.net/technician/jobs
- https://vinzpos.is-best.net/technician/all-jobs
- https://vinzpos.is-best.net/technician/reports
  (My jobs and Items used; test Excel/PDF export)

STEP 9 - SECURITY CHECK
-----------------------
These URLs must return 403 or 404 and must NEVER download:
  https://vinzpos.is-best.net/vinzpos-app/.env
  https://vinzpos.is-best.net/vinzpos-app/composer.json
  https://vinzpos.is-best.net/vinzpos-app/vendor/autoload.php
  https://vinzpos.is-best.net/vinzpos-app/storage/logs/laravel.log

If any file opens, the vinzpos-app/.htaccess deny rules are not being applied.

STEP 10 - SEO CHECK
-------------------
Open these URLs after deployment:
- https://vinzpos.is-best.net/robots.txt    (should list Sitemap: line)
- https://vinzpos.is-best.net/sitemap.xml   (only https://vinzpos.is-best.net/)
- https://vinzpos.is-best.net/llms.txt
- https://vinzpos.is-best.net/              (View Source should contain the
  title, meta description, canonical, Open Graph/Twitter tags, JSON-LD, and
  the landing content without needing JavaScript)
- http://vinzpos.is-best.net/ and https://www.vinzpos.is-best.net/  (must
  301 in one hop to https://vinzpos.is-best.net/)
- https://vinzpos.is-best.net/login  (should send X-Robots-Tag: noindex,
  nofollow and contain a noindex robots meta tag)

The landing page is server-rendered by Laravel/Blade, so it does not need
Node or an SSR server on ByetHost. ByetHost's own JavaScript anti-bot
challenge can still affect non-browser crawlers; resolve that with the host
if search/social crawlers cannot fetch the page HTML.

NOTES
-----
- Product and brand images are already copied to htdocs/storage.
- PUBLIC_STORAGE_IN_PUBLIC=true makes new uploads go to htdocs/storage, so no
  storage:link is required.
- No SSH, Composer, or Artisan is available on Byet free hosting.
- Report exports are Excel/PDF only and use dompdf and PhpSpreadsheet; large
  reports may hit memory limits on free hosting.
- Service invoices print through the browser print dialog (57mm receipt layout).
- If the database import fails, split the SQL file or import through phpMyAdmin.
- Back up the database and htdocs/storage regularly.
- SEO files (robots.txt, sitemap.xml, llms.txt) and optimized logos/OG image
  are static files in htdocs and are already included in the upload zip.
