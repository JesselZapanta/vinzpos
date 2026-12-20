# Audit: Byet.host Deployment Package

**Date**: 2026-12-15 20:40:02
**Task**: Create a ready-to-upload deployment folder with a built zip for Byet.host.

## Files Changed

| File | Changes |
|------|---------|
| `config/filesystems.php` | Added `PUBLIC_STORAGE_IN_PUBLIC` support so the public disk can write to the web-root `storage` folder on shared hosting where symlinks are unavailable. Local default behavior is unchanged. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | New 20.5 MB deployment archive. Extract into `vinzpos.is-best.net/htdocs`. Contains the public files, `vinzpos-app/` with production `vendor/`, built Vite assets, deployment `.env`, deny `.htaccess`, uploads, and database migrations/seeders. |
| `deploy-byethost/vinzpos-database.sql` | New full database dump with data (about 268 KB) for import through phpMyAdmin. |
| `deploy-byethost/DEPLOY-README.txt` | Step-by-step Byet deployment instructions and security checks. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

Built a self-contained upload package for the Byet in-htdocs layout:

```text
vinzpos.is-best.net/htdocs/
├── index.php          (paths adjusted to vinzpos-app)
├── .htaccess
├── build/             (production Vite assets)
├── images/
├── favicon*
├── storage/           (public uploads served at /storage)
└── vinzpos-app/
    ├── app/, bootstrap/, config/, database/, resources/, routes/
    ├── vendor/        (production dependencies only)
    ├── public/build/  (Vite manifest for Laravel)
    ├── storage/
    ├── .env           (production template with fresh APP_KEY)
    ├── .htaccess      (deny all web access)
    └── artisan
```

## Verification

- `npm run build` — passed; fresh production assets copied.
- Production Composer install — 115 packages, no dev dependencies.
- Staged Laravel version: `13.43.0`.
- `vinzpos-byethost-upload.zip` integrity check: `tar -tf` exit 0, **11,924 entries**.
- Verified archive contains:
  - Root `index.php`, `.htaccess`, `build/manifest.json`, `images/vinz-itech-logo.png`
  - `vinzpos-app/.env`, `.htaccess`, `artisan`, `vendor/autoload.php`
  - `vinzpos-app/public/build/manifest.json`
  - `vinzpos-app/storage/app/public` product/brand images
  - `storage` public upload directory with existing images
  - `.gitignore` files for writable storage/cache directories
- `htdocs/index.php` — `php -l` passed.
- Staged `config/filesystems.php` resolves the public disk root to `<htdocs>/storage` with `PUBLIC_STORAGE_IN_PUBLIC=true`.
- Database dump contains `CREATE TABLE` and `INSERT INTO` statements for all tables, including `stock_batches`; no `CREATE DATABASE` or `USE` statements.
- Deployment `.env` has a fresh `APP_KEY`, `APP_URL=https://vinzpos.is-best.net`, production settings, and placeholder DB credentials.

## Notes

- The user must still create the MySQL database in VistaPanel, import `vinzpos-database.sql`, and edit the four `DB_*` values in `vinzpos-app/.env`.
- `PUBLIC_STORAGE_IN_PUBLIC=true` makes new uploads go directly to `htdocs/storage`, so `php artisan storage:link` is not required on Byet.
- The zip contains a deployment `.env` with placeholder credentials and a generated `APP_KEY`; it does not contain the local `.env` or local database credentials.
- Seeded admin account uses the default password `password`; the README instructs changing it immediately.
- `deploy-byethost/` and the `config/filesystems.php` change are uncommitted.
