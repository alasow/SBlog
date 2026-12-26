# Blog site workflow

1. Back up the database and run `scripts/sql/add-blogger-role.sql` once. Assign the Blogger role to a trusted verified student account in Admin > Blog site requests. New registrations remain students. Teachers can also request a site without changing roles. Promotion replaces the student role; existing enrollments are not deleted.
2. In the teacher or blogger workspace, open My blog site and submit a title, address and description. One site is allowed per account.
3. Admin > Blog site requests approves the identity and starter content or returns feedback for resubmission. Approved sites show a starter page immediately.
4. Authors use Blog Studio to write and submit articles. Admin > Blog review approves publication. Only published articles appear on the site.

The application creates the `blog_sites` and `blog_site_reviews` tables and adds a nullable `blog_articles.site_id` on first use, following the existing blog schema initialization pattern. The database account needs DDL rights; in production, provision schema with a controlled migration before deploying if runtime DDL is disallowed. Existing articles remain unchanged and continue to appear in Insights.

For public subdomains, configure wildcard DNS and TLS at the reverse proxy and forward the original Host to Next.js. The application routes single-label `*.sarmad.so` hosts to approved sites. Keep session cookies host-only; do not share authentication cookies across arbitrary subdomains. Site previews also work at `/blog-sites/<slug>` on the main domain. Manual DNS-01 certificates require renewal before expiry; configure a supported automated DNS renewal method separately.
