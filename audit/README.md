# Audit Log (newest first)

| # | Audit File | Date | Task |
|---|-----------|------|------|
| 1 | 20261220-145835-push-seo-fixes-to-origin.md | 2026-12-20 14:58:35 | Commit SEO audit implementation as 5cc31bc and push main to origin |
| 2 | 20261220-125447-seo-fix-implementation.md | 2026-12-20 12:54:47 | Implement SEO audit findings: Blade server-rendered landing, canonical/OG/Twitter/JSON-LD, robots/sitemap/llms, server+header noindex, HTTPS/www .htaccess, optimized WebP/WOFF2/mobile, rebuilt ByetHost zip |
| 3 | 20261220-122346-seo-audit-vinzpos.md | 2026-12-20 12:23:46 | Audit-only SEO check: production SSR/ByetHost challenge (P0), sitemap/canonical/HTTPS/noindex/metadata/schema/perf/mobile findings; no app changes |
| 4 | 20261220-094455-push-main-to-origin.md | 2026-12-20 09:44:55 | Commit 128 pending files as bcbebc3 (service modules, reports, SQL/ERD/Mermaid, ByetHost deployment) and push main to origin |
| 5 | 20261219-224833-update-byethost-deployment.md | 2026-12-19 22:48:33 | Refresh ByetHost upload zip with latest build/source, update DEPLOY-README for service modules and smoke tests, validate SQL fresh import and extracted-zip smoke test |
| 6 | 20261219-184927-update-sql-dump-erd-mermaid.md | 2026-12-19 18:49:27 | Refresh SQL dumps (33 tables incl. service modules), regenerate ERD drawio/png/mmd (25 business tables, 36 relationships, SERVICE & BILLING group), and update SYSTEM.md Mermaid diagram |
| 7 | 20261219-155857-technician-reports-module.md | 2026-12-19 15:58:57 | Add technician Reports module (My jobs + Items used, tech-scoped queries, KPIs, Excel/PDF exports, sidebar link); tests, build, deploy zip refreshed |
| 8 | 20261219-154823-dashboard-reports-service-modules.md | 2026-12-19 15:48:23 | Update admin/cashier dashboards and reports for service jobs and service invoices (service panels, new report tabs, KPIs, Excel/PDF exports, cashier scoping, movement labels); build and deploy zip refreshed |
| 9 | 20261219-144112-service-invoice-print-remove-payments.md | 2026-12-19 14:41:12 | Add POS-style printable service invoice; remove Record payment (model/request/route/table/migration/types/UI/tests), replace Collected with Voided stat; drop local payments table, refresh SQL dump/build/deploy zip |
| 10 | 20261219-132722-unassigned-jobs-editable-take.md | 2026-12-19 13:27:22 | Allow all technicians to edit unassigned service jobs and take them (status/notes/items + Take job endpoint/UI, race-safe assignment); tests, build, deploy zip refreshed |
| 11 | 20261219-003817-technician-job-detail-page.md | 2026-12-19 00:38:17 | Make technician job view a real page at /technician/jobs/{id} instead of a dialog; Open links navigate to 3-column page with container-query layout; tests, build, deploy zip refreshed |
| 12 | 20261219-001701-technician-dialog-search-selected-columns.md | 2026-12-19 00:17:01 | Split technician dialog into 3 columns: job details/notes, Product search list, and Selected items + status; fixed-height result/list areas; refresh build and deploy zip |
| 13 | 20261219-000237-reduce-technician-dialog-empty-space.md | 2026-12-19 00:02:37 | Remove technician job dialog fixed-height empty spaces; use content height capped at 88vh while keeping 3 columns and stable search overlay; refresh build and deploy zip |
| 14 | 20261218-235745-technician-job-dialog-three-columns.md | 2026-12-18 23:57:45 | Make technician job dialog larger and reorganize into 3 desktop columns (job details, Items used, notes/status), 2 cols tablet, stacked mobile; refresh build and deploy zip |
| 15 | 20261218-234830-stabilize-technician-dialog-search-results.md | 2026-12-18 23:48:30 | Stabilize technician job dialog size, overlay search results limited to 2, remove quantity input from results (adds qty 1; adjust with stepper); test/build/deploy zip refresh |
| 16 | 20261218-232928-redesign-technician-job-dialog-two-column.md | 2026-12-18 23:29:28 | Redesign technician job dialog wider two-column layout with prominent Items used panel, quantity stepper, search layout; refresh build and deploy zip |
| 17 | 20261218-230224-items-used-and-service-billing-modules.md | 2026-12-18 23:02:24 | Implement normalized items-used-on-job module (technician FIFO stock use/restore) and cashier service billing module (invoices/lines/payments/void), tests, deploy zip and SQL dump refresh |
| 18 | 20261218-210233-technician-job-notes.md | 2026-12-18 21:02:33 | Add nullable service_jobs.notes via existing migration; technician notes textarea/save endpoint, admin view display, tests, deploy zip and SQL dump refresh |
| 19 | 20261217-214653-technician-all-jobs-module.md | 2026-12-17 21:46:53 | Add technician All Jobs page/API with search, status filter, technician column, stats, read-only details for unassigned jobs, tests, and deploy zip refresh |
| 20 | 20261217-203804-technician-jobs-priority-tag.md | 2026-12-17 20:38:04 | Add priority tags to technician jobs, technician dashboard, and admin service job rows; fix mobile Open action fit; refresh build/deploy zip |
| 21 | 20261217-200823-services-crud-module-service-types.md | 2026-12-17 20:08:23 | Add admin Services CRUD module (Service details) backed by service_types with list/search/filter, create/edit/delete, tests, deploy zip and SQL dump refresh |
| 22 | 20261217-194958-customer-contact-service-jobs-only.md | 2026-12-17 19:49:58 | Add nullable customers.contact migration column and Contact (optional) input only on service jobs (not POS); refresh build, deploy zip and SQL dump |
| 23 | 20261217-194404-service-job-multi-technician-checkbox-table.md | 2026-12-17 19:44:04 | Add multi-select technician checkbox table to service job create/assign dialogs with active assignment support, tests, deploy zip and SQL dump refresh |
| 24 | 20261217-192948-service-job-customer-two-columns.md | 2026-12-17 19:29:48 | Set service job customer details to 2 columns: last/first name side by side and full-width TIN row; refresh build and deploy zip |
| 25 | 20261217-151054-fix-service-job-form-widths.md | 2026-12-17 15:10:54 | Fix service job form equal full-width inputs and select widths across admin/technician dialogs; refresh build and deploy zip |
| 26 | 20261217-140821-service-jobs-pos-customer-input.md | 2026-12-17 14:08:21 | Update admin service job customer entry to POS-style Last name, First name, and optional TIN inputs; refresh build/deploy package |
| 27 | 20261217-133810-implement-service-jobs-module.md | 2026-12-17 13:38:10 | Implement full service jobs module: admin create/assign/reassign/cancel/delete, technician dashboard/jobs/status updates, tests, deploy zip and SQL dump refresh |
| 28 | 20261217-131405-create-service-job-table-migrations.md | 2026-12-17 13:14:05 | Create normalized service_types, service_jobs, and service_job_assignments table migrations only |
| 29 | 20261217-105336-add-technician-users-and-dashboard.md | 2026-12-17 10:53:36 | Add three seeded technician users and role-specific technician dashboard (dashboard-only, no job features) |
| 30 | 20261217-102422-redesign-cctv-section.md | 2026-12-17 10:24:22 | Redesign CCTV section to match Contact/WiFi two-column white-card layout and refresh deploy zip |
| 31 | 20261216-212314-align-wifi-section-design.md | 2026-12-16 21:23:14 | Align WiFi section with Contact/Services light two-column layout and refresh deploy zip |
| 32 | 20261216-210225-redesign-wifi-internet-section.md | 2026-12-16 21:02:25 | Redesign WiFi vendo and internet section with light editorial layout and blue visual card |
| 33 | 20261216-204129-landing-wifi-internet-section.md | 2026-12-16 20:41:29 | Add dedicated WiFi vendo and internet section with nav/footer links and refresh deploy zip |
| 34 | 20261216-203157-landing-wifi-vendo-internet.md | 2026-12-16 20:31:57 | Add WiFi vendo and internet connection services to landing page and refresh deploy zip |
| 35 | 20261215-204002-byethost-deployment-package.md | 2026-12-15 20:40:02 | Build ready-to-upload Byet.host deployment package and storage support |
| 36 | 20261215-112121-mobile-readiness-audit.md | 2026-12-15 11:21:21 | Audit full system mobile readiness at 390px |
| 37 | 20261215-111203-equalize-landing-cta-buttons.md | 2026-12-15 11:12:03 | Equalize landing page CTA button sizes |
| 38 | 20261213-200429-mermaid-tb-native-erd-preview.md | 2026-12-13 20:04:29 | Revert Mermaid LR layout and add rendered native ERD preview |
| 39 | 20261213-200040-orthogonal-crowfoot-alignment.md | 2026-12-13 20:00:40 | Align ER crow feet with orthogonal connectors and explicit table ports |
| 40 | 20261213-193040-mermaid-crowfoot-layout.md | 2026-12-13 19:30:40 | Correct Mermaid ERD crow-foot layout with parent-first ordering and LR direction |
| 41 | 20261213-192426-system-logo-favicons.md | 2026-12-13 19:24:26 | Use the system logo for favicon and app icon assets |
| 42 | 20261212-224507-refresh-sql-erd-mermaid.md | 2026-12-12 22:45:07 | Regenerate SQL dump, draw.io ERD, and Mermaid after stock_batches |
| 43 | 20261212-220902-stock-batches-refactor.md | 2026-12-12 22:09:02 | Extract FIFO batches into stock_batches with batch-only movements and regression tests |
| 44 | 20261212-190430-generate-erd-from-schema.md | 2026-12-12 19:04:30 | Generate draw.io and Mermaid ERD from the database schema |
| 45 | 20261212-134112-disable-registration.md | 2026-12-12 13:41:12 | Disable public registration route and register page |
| 46 | 20261212-130348-consolidated-migrations-fresh-seed.md | 2026-12-12 13:03:48 | Consolidate to one migration per table, fresh migrate, and seed |
| 47 | 20261211-095523-store-settings-admin-only.md | 2026-12-11 09:55:23 | Restrict Store Settings to admins and hide it from cashiers |
| 48 | 20261211-093548-cashier-dashboard-refresh.md | 2026-12-11 09:35:48 | Redesign cashier Dashboard with hero, period KPIs, trends, and quick actions |
| 49 | 20261210-224303-cashier-reports-refresh.md | 2026-12-10 22:43:03 | Redesign cashier Reports with admin-style UI, KPIs, and scoped PDF/Excel exports |
| 50 | 20261210-220656-cashier-history-returns-refresh.md | 2026-12-10 22:06:56 | Redesign cashier Sales History and Returns with shared responsive components |
| 51 | 20261210-211247-cashier-pos-redesign.md | 2026-12-10 21:12:47 | Redesign cashier POS with branded workspace, product tiles, cart, and checkout dialog |
| 52 | 20261210-201850-admin-dashboard-refresh.md | 2026-12-10 20:18:50 | Redesign admin Dashboard with hero, KPI cards, and responsive panels |
| 53 | 20261210-162419-reports-excel-pdf-only.md | 2026-12-10 16:24:19 | Remove admin CSV export, keep Excel and PDF |
| 54 | 20261210-160843-report-excel-themed-export.md | 2026-12-10 16:08:43 | Add themed Excel report export alongside CSV |
| 55 | 20261210-154827-report-exports-pdf-csv.md | 2026-12-10 15:48:27 | Add designed PDF and CSV exports to reports |
| 56 | 20261210-142616-reports-module-refresh.md | 2026-12-10 14:26:16 | Improve admin Reports module with tabs, KPIs, and better tables |
| 57 | 20261210-133658-void-sales-module-refresh.md | 2026-12-10 13:36:58 | Refresh admin Void Sales module with table and dialogs |
| 58 | 20261210-125829-returns-module-refresh.md | 2026-12-10 12:58:29 | Refresh admin Returns module with table and dialogs |
| 59 | 20261210-123552-sales-history-module-refresh.md | 2026-12-10 12:35:52 | Refresh admin Sales History module with table and view dialog |
| 60 | 20261210-114606-purchase-orders-module-refresh.md | 2026-12-10 11:46:06 | Refresh admin Purchase Orders module with table and dialogs |
| 61 | 20261210-111839-suppliers-module-refresh.md | 2026-12-10 11:18:39 | Refresh admin Suppliers module with table and form components |
| 62 | 20261210-105616-form-error-alignment.md | 2026-12-10 10:56:16 | Keep form inputs aligned when validation errors appear |
| 63 | 20261210-104543-products-module-refresh.md | 2026-12-10 10:45:43 | Refresh admin Products module with table and form components |
| 64 | 20261210-095852-brands-module-refresh.md | 2026-12-10 09:58:52 | Refresh admin Brands module with table and form components |
| 65 | 20261210-093339-categories-module-refresh.md | 2026-12-10 09:33:39 | Refresh admin Categories module with table and form components |
| 66 | 20261205-202311-vinz-itech-modern-bento-landing.md | 2026-12-05 20:23:11 | Modern bento Vinz-ITech landing redesign |
| 67 | 20261205-201815-vinz-itech-bold-editorial-landing.md | 2026-12-05 20:18:15 | Bold editorial Vinz-ITech landing redesign |
| 68 | 20261205-201251-vinz-itech-minimal-landing-redesign.md | 2026-12-05 20:12:51 | Minimal modern Vinz-ITech landing redesign |
| 69 | 20261205-200658-vinz-itech-landing-redesign.md | 2026-12-05 20:06:59 | Redesign store-specific Vinz-ITech landing page |
| 70 | 20261205-193040-vinz-itech-landing-page.md | 2026-12-05 19:30:40 | Design Vinz-ITech landing page |
| 71 | 20261204-223713-webp-image-conversion.md | 2026-12-04 22:37:13 | Convert product and brand uploads to WebP |
| 72 | 20261204-213654-brand-photo.md | 2026-12-04 21:36:54 | Add brand photo upload and thumbnails |
| 73 | 20261204-212057-product-name-full-width.md | 2026-12-04 21:20:57 | Make product name field full width |
| 74 | 20261204-204258-product-photo.md | 2026-12-04 20:42:58 | Add product photo upload and display |
| 75 | 20261203-203748-po-receive-price-confirmation.md | 2026-12-03 20:37:48 | Require selling-price confirmation on PO receive |
| 76 | 20261203-200308-per-batch-price-editing.md | 2026-12-03 20:03:08 | Add per-batch selling price editing |
| 77 | 20261203-194259-pos-card-price-tiers.md | 2026-12-03 19:42:59 | Show per-batch price tiers on POS cards |
| 78 | 20261203-191729-reprice-unsold-stock.md | 2026-12-03 19:17:30 | Reprice unsold stock when editing a product |
| 79 | 20261203-154336-mixed-price-fifo-batches.md | 2026-12-03 15:43:36 | Add mixed FIFO selling prices and per-item receipt prices |
| 80 | 20261203-143647-fifo-batch-implementation.md | 2026-12-03 14:36:47 | Implement and verify FIFO/batch costing |
| 81 | 20261203-140450-commit-push-reports-and-plan.md | 2026-12-03 14:04:50 | Commit and push Reports module and FIFO plan |
| 82 | 20261203-140303-fifo-batch-plan-document.md | 2026-12-03 14:03:03 | Write FIFO/batch implementation plan |
| 83 | 20261203-110924-reports-dashboard-module.md | 2026-12-03 11:09:24 | Implement admin and cashier reports and dashboards |
| 84 | 20261203-104115-commit-push-void-sales.md | 2026-12-03 10:41:15 | Commit and push Void Sales module |
| 85 | 20261203-103608-void-sales-module-review.md | 2026-12-03 10:36:08 | Review Void Sales module |
| 86 | 20261203-100533-void-sales-actions-dropdown.md | 2026-12-03 10:05:33 | Use dropdown menu for Void Sales actions |
| 87 | 20261203-095002-void-sales-reverse-action.md | 2026-12-03 09:50:02 | Voided-only list and Reverse action in VoidSaleController |
| 88 | 20261203-092510-void-sales-list-all-sales.md | 2026-12-03 09:25:10 | Show all sales on the Void Sales page |
| 89 | 20261203-091710-admin-void-sales-module.md | 2026-12-03 09:17:10 | Implement admin Void Sales module |
| 90 | 20261203-085633-commit-sales-history-and-returns.md | 2026-12-03 08:56:33 | Commit Sales History and Returns & Refunds work |
| 91 | 20261202-223435-admin-cashier-returns-review.md | 2026-12-02 22:34:35 | Review admin and cashier Returns modules |
| 92 | 20261202-214808-cashier-returns-module.md | 2026-12-02 21:48:08 | Add cashier Returns & Refunds module |
| 93 | 20261202-213106-returns-sales-endpoint-and-spec-cleanup.md | 2026-12-02 21:31:06 | Move sale options out of getdata and clean up spec |
| 94 | 20261202-211924-returns-module-review.md | 2026-12-02 21:19:24 | Review Returns module end to end |
| 95 | 20261202-210308-returns-price-column.md | 2026-12-02 21:03:08 | Add price column to returnable items |
| 96 | 20261202-205335-returns-sale-detail-card.md | 2026-12-02 20:53:35 | Card layout for Returns sale details |
| 97 | 20261202-204638-remove-refund-reference-from-returns.md | 2026-12-02 20:46:38 | Remove refund reference from Returns module |
| 98 | 20261202-201838-returns-single-column-sale-select.md | 2026-12-02 20:18:38 | Single-column Returns dialogs with PO-style sale select |
| 99 | 20261202-200958-remove-refund-method-and-two-column-return-dialog.md | 2026-12-02 20:09:58 | Remove refund method and make Returns dialogs two columns |
| 100 | 20261202-200202-align-returns-with-products-conventions.md | 2026-12-02 20:02:02 | Align Returns page and code with Products conventions |
| 101 | 20261202-195419-admin-returns-refunds-module.md | 2026-12-02 19:54:19 | Implement admin Returns & Refunds module |
| 102 | 20261202-154453-sales-history-items-left-only.md | 2026-12-02 15:44:53 | Keep only sale items on left of detail dialog |
| 103 | 20261202-153339-sales-history-pos-style-dialog.md | 2026-12-02 15:33:39 | Match Sales History dialog to POS design |
| 104 | 20261202-151931-sales-history-dialog-scrollbar-gutter.md | 2026-12-02 15:19:31 | Keep Amount column clear of dialog scrollbar |
| 105 | 20261202-150840-sales-history-dialog-two-columns.md | 2026-12-02 15:08:40 | Make Sales History detail dialog two columns |
| 106 | 20261202-145658-sales-history-module.md | 2026-12-02 14:56:58 | Implement Sales History module for admin and cashier |
| 107 | 20261202-142922-pos-module-recheck-3.md | 2026-12-02 14:29:22 | Re-check POS module after invoice backfill |
| 108 | 20261202-142517-pos-invoice-backfill.md | 2026-12-02 14:25:17 | Backfill old POS invoice numbers |
| 109 | 20261202-141730-pos-daily-invoice-format.md | 2026-12-02 14:17:30 | Use daily invoice numbers INV-YYYYMMDD-#### |
| 110 | 20261202-140511-pos-module-recheck-2.md | 2026-12-02 14:05:11 | Re-check POS module after toast message change |
| 111 | 20261202-140054-pos-stock-toast-message.md | 2026-12-02 14:00:54 | Change POS stock toast message |
| 112 | 20261202-134820-pos-module-recheck.md | 2026-12-02 13:48:20 | Re-check POS module after latest changes |
| 113 | 20261202-134144-pos-unit-and-editable-quantity.md | 2026-12-02 13:41:44 | Show product unit and allow typed cart quantity |
| 114 | 20261202-132835-pos-receipt-remove-payment-method.md | 2026-12-02 13:28:35 | Remove payment method from POS receipt |
| 115 | 20261202-132252-pos-receipt-field-labels.md | 2026-12-02 13:22:52 | Add field labels to POS receipt |
| 116 | 20261202-130805-pos-module-review.md | 2026-12-02 13:08:05 | Review POS module against specs and check for errors |
| 117 | 20261202-130002-pos-receipt-width-57mm.md | 2026-12-02 13:00:02 | Fix printed receipt width to 57 mm |
| 118 | 20261202-125024-pos-backend-stock-limit.md | 2026-12-02 12:50:24 | Enforce stock limit in POS checkout backend |
| 119 | 20261202-115925-pos-cart-stock-limit.md | 2026-12-02 11:59:25 | Enforce inventory limit when adding to POS cart |
| 120 | 20261202-112354-pos-cashier-vat-rule.md | 2026-12-02 11:23:54 | Add cashier to receipt and apply store-driven VAT rule |
| 121 | 20261202-105252-pos-receipt-store-details.md | 2026-12-02 10:52:52 | Use store settings details on printed receipt |
| 122 | 20261202-104348-fix-store-prices-include-tax-checkbox.md | 2026-12-02 10:43:48 | Fix "Prices include tax" checkbox not persisting in store settings |
| 123 | 20261202-101540-pos-checkout-backend.md | 2026-12-02 10:15:40 | Implement POS checkout backend |
| 124 | 20261202-094355-pos-component-split.md | 2026-12-02 09:43:55 | Split POS page into local components |
| 125 | 20261202-093523-pos-dialog-two-column-print-receipt.md | 2026-12-02 09:35:23 | Widen checkout dialog and move receipt styling to print only |
| 126 | 20261202-092541-pos-receipt-dialog.md | 2026-12-02 09:25:41 | Add receipt confirmation dialog to POS checkout |
| 127 | 20261202-090821-pos-remove-page-header.md | 2026-12-02 09:08:21 | Remove POS page header bar |
| 128 | 20261202-090028-pos-restore-vh-medium-screens.md | 2026-12-02 09:00:28 | Restore 100vh workspace on medium and large screens |
| 129 | 20261201-205653-pos-mobile-scroll-pointer.md | 2026-12-01 20:56:53 | Fix mobile POS scrolling and gate 100vh to fine pointers |
| 130 | 20261201-162257-pos-100vh-large-screens-only.md | 2026-12-01 16:22:57 | Limit POS 100vh workspace to large screens |
| 131 | 20261201-155505-pos-full-height-product-image.md | 2026-12-01 15:55:05 | Make POS product image placeholder full height |
| 132 | 20261201-153402-pos-product-thumbnail-placeholder.md | 2026-12-01 15:34:02 | Add product image placeholder to POS cards |
| 133 | 20261201-152347-pos-remove-payment-method-toasts-top-right.md | 2026-12-01 15:23:47 | Remove POS payment method and move toasts to top-right |
| 134 | 20261201-151125-pos-full-height-redesign.md | 2026-12-01 15:11:25 | Redesign POS as a full-height slate workspace |
| 135 | 20261201-142151-pos-customer-three-fields.md | 2026-12-01 14:21:51 | Match POS customer inputs to customers table |
| 136 | 20261201-111013-pos-customer-inputs.md | 2026-12-01 11:10:13 | Add customer information inputs to POS |
| 137 | 20261201-110139-pos-cart-customer.md | 2026-12-01 11:01:39 | Enlarge POS cart and show walk-in customer information |
| 138 | 20261201-105707-pos-cart-toasts.md | 2026-12-01 10:57:07 | Add POS cart toast notifications |
| 139 | 20261201-105231-pos-small-screen-cards.md | 2026-12-01 10:52:31 | Limit POS product cards on small screens with View more |
| 140 | 20261201-104110-pos-pagination.md | 2026-12-01 10:41:10 | Paginate POS products and hide small-screen empty state |
| 141 | 20261201-103006-pos-card-redesign.md | 2026-12-01 10:30:06 | Redesign POS product cards using ui-ux-pro-max |
| 142 | 20261201-102118-install-ui-ux-pro-max-skill.md | 2026-12-01 10:21:18 | Install UI UX Pro Max skill globally |
| 143 | 20261201-101559-pos-product-image-placeholder.md | 2026-12-01 10:15:59 | Add product name and image placeholder to POS cards |
| 144 | 20261201-101134-cashier-pos-frontend.md | 2026-12-01 10:11:34 | Build cashier POS frontend |
| 145 | 20261201-095908-purchase-order-seeder-stock.md | 2026-12-01 09:59:08 | Add POS stock data directly to PurchaseOrderSeeder |
| 146 | 20261201-094820-product-stock-column.md | 2026-12-01 09:48:20 | Show on-hand stock in the Products table |
| 147 | 20261130-214806-role-based-sidebar-nav.md | 2026-11-30 21:48:06 | Add role-specific admin and cashier sidebar navigation |
| 148 | 20261130-214419-role-specific-dashboard-urls.md | 2026-11-30 21:44:19 | Add role-specific admin and cashier dashboard URLs |
| 149 | 20261130-213309-fix-role-dashboard.md | 2026-11-30 21:33:09 | Fix role middleware, dashboard controller and role-based dashboards |
| 150 | 20261130-160000-purchase-order-seeder.md | 2026-11-30 16:00:00 | Add PurchaseOrderSeeder with realistic POs and stock movements |
| 151 | 20261130-153000-dialog-no-outside-close.md | 2026-11-30 15:30:00 | Prevent all dialogs from closing on outside click |
| 152 | 20261130-150000-po-item-label-divs.md | 2026-11-30 15:00:00 | Replace PO item Labels with divs and fix delete button alignment |
| 153 | 20261130-144500-po-item-labels.md | 2026-11-30 14:45:00 | Add visible labels to PO item fields |
| 154 | 20261130-143000-po-searchable-selects.md | 2026-11-30 14:30:00 | Add search to supplier and item inputs in PO form |
| 155 | 20261130-140000-purchase-orders-module.md | 2026-11-30 14:00:00 | Implement Purchase Orders module with status workflow and stock receipt |
| 156 | 20261130-133000-supplier-sidebar-icon.md | 2026-11-30 13:30:00 | Change Supplier sidebar icon to Truck |
| 157 | 20261130-130000-supplier-seeder.md | 2026-11-30 13:00:00 | Add SupplierSeeder with Mindanao-based computer-store suppliers |
| 158 | 20261130-123000-supplier-index-and-type.md | 2026-11-30 12:30:00 | Update Supplier index page and add Supplier type |
| 159 | 20261130-120000-fix-supplier-model-and-requests.md | 2026-11-30 12:00:00 | Fix Supplier model fillable and validation requests |
| 160 | 20261130-113000-sidebar-icons.md | 2026-11-30 11:30:00 | Change sidebar icons to distinct icons per module |
| 161 | 20261130-111000-store-setting-seeder.md | 2026-11-30 11:10:00 | Add StoreSettingSeeder with default store values |
| 162 | 20261130-110000-store-settings-module.md | 2026-11-30 11:00:00 | Implement Store Settings module (model, controller, settings page) |
| 163 | 20261130-104500-fix-product-seeder-unit.md | 2026-11-30 10:45:00 | Fix Product Seeder unit value to match `units.ts` |
| 164 | 20261130-103956-order-listings-by-id.md | 2026-11-30 10:39:56 | Order admin listings by latest ID |
| 165 | 20261130-103846-products-module.md | 2026-11-30 10:38:46 | Products module — CRUD, auto-generated SKU/barcode, seeder |
| 166 | 20261129-203920-status-rename-and-seeders.md | 2026-11-29 20:39:20 | Rename `is_active` to `status`, add computer-store seeders |
| 167 | 20261129-194811-category-brand-modules.md | 2026-11-29 19:48:11 | Category and Brand admin modules |
| 168 | 20261128-201759-initial-setup-and-users.md | 2026-11-28 20:17:59 | Initial git setup and Users module |
| 169 | 20261125-103848-atomic-columns-in-original-migrations.md | 2026-11-25 10:38:48 | Remove extra migration and apply atomic name/address columns directly in original migrations |
| 170 | 20261125-103456-atomic-name-address-columns.md | 2026-11-25 10:34:56 | Split person names and postal addresses into atomic columns for 1NF |
| 171 | 20261125-102757-inventory-pos-migrations-3nf.md | 2026-11-25 10:27:57 | Create and run inventory + POS migrations only, normalized to 1NF/2NF/3NF |
| 172 | 20261125-102105-remove-vendo-inventory-pos-only.md | 2026-11-25 10:21:05 | Remove vendo from `SYSTEM.md` so the current scope is strictly inventory + POS |
| 173 | 20261125-101029-sales-receipt-retention-3nf.md | 2026-11-25 10:10:29 | Keep permanent sales/receipt history for reporting while maintaining 3NF |
| 174 | 20261125-100027-stock-in-pricing-policy.md | 2026-11-25 10:00:27 | Clarify stock-in pricing policy |
| 175 | 20261125-095008-focus-inventory-pos-first.md | 2026-11-25 09:50:08 | Update `SYSTEM.md` to focus on inventory + POS first |
| 176 | 20261124-210119-simplify-system-spec.md | 2026-11-24 21:01:19 | Simplify `SYSTEM.md` to POS + product inventory + vendo spec |
| 177 | 20261124-205148-add-vendo-module.md | 2026-11-24 20:51:48 | Add WiFi vendo module, technician role to `SYSTEM.md` |
| 178 | 20261124-204150-complete-system-spec.md | 2026-11-24 20:41:50 | Complete `SYSTEM.md` into a full Vinz POS specification |
