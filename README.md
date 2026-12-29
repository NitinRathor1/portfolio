# Developer portfolio

A responsive React portfolio with a MySQL-backed Express API and a protected content-management dashboard. The profile, experience, education, skills, and resume-based projects are populated from Nitin Rathor's resume, alongside additional featured projects.

## Stack

- **Client:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide, Axios, React Hook Form
- **API:** Node.js, Express, mysql2, JWT in an HTTP-only cookie, bcrypt, Multer, Nodemailer
- **Database:** MySQL 8+

## Requirements

- Node.js 20.19 or newer and npm
- MySQL 8+ locally or a hosted MySQL-compatible database

## Local setup

1. Create a MySQL database, then copy `.env.example` to `.env` (replace any old `MONGODB_URI` setting with the `MYSQL_*` settings). Set the MySQL host, port, user, password, and database name, a random `JWT_SECRET` of at least 32 characters, and a unique admin email/password (the password must be at least 12 characters). Never use the example values in a public deployment.

   For a local MySQL server, create the database with:

   ```sql
   CREATE DATABASE developer_portfolio
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

   The API creates its tables on startup. The configured MySQL user needs permission to create tables on this database.
2. Install dependencies from the project root:

   ```sh
   npm install
   ```

3. Ensure MySQL is running, then load the development admin and starter portfolio:

   ```sh
   npm run seed
   ```

   Seeding is safe to repeat: it updates the admin/profile and inserts resume-based content only into empty collection tables.
   If `ADMIN_PASSWORD` is missing or shorter than 12 characters, the portfolio content is still seeded but admin account setup is skipped until a valid password is configured.

4. Start the API and Vite client in separate terminals:

   ```sh
   npm run dev:server
   npm run dev:client
   ```

5. Open `http://localhost:5173`. The admin login is at `http://localhost:5173/admin/login`, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

The client uses `http://localhost:5000/api` by default. Set `VITE_API_URL` in `client/.env` to the public API base URL when the API is hosted elsewhere. Keep the frontend and API on the same site (for example, through a reverse proxy) so the strict same-site admin cookie is sent.

## Portfolio and admin

- Public content is loaded from the API; if the API is unavailable, the client displays bundled resume-based fallback content.
- The entrepreneurship section distinguishes Anti Bikli Ventures (business venture) from Safe Safar (product and brand). Its mobile screens are an illustrative concept preview, not production screenshots or a claim that the product has launched.
- From `/admin`, manage projects, skills, experience, education, services, testimonials, personal details, and contact form messages.
- Records can be added, edited, and removed in the dashboard. The content editor accepts JSON matching the resource fields defined in the API. Use **Upload image** to upload profile, project, or testimonial images (JPEG, PNG, WebP, or GIF; maximum 5 MB).
- The resume route at `/resume` renders the current portfolio details; select **Save as PDF** and choose “Save to PDF” in the browser print dialog.
- Public API reads are available at `/api/portfolio`, `/api/projects`, `/api/skills`, `/api/experience`, `/api/education`, `/api/services`, and `/api/testimonials`. Admin mutations require the login cookie. Contact messages can be submitted at `POST /api/contact`; admin-only message listing is `GET /api/contact`.
- Contact messages are stored even when SMTP is not configured. Configure the `SMTP_*`, `MAIL_FROM`, and `CONTACT_TO_EMAIL` variables to send email notifications. The form response indicates when email notification is unavailable.

## Environment variables

See `.env.example` for the required MySQL host, port, user, password, database, API, client-origin, JWT, seed-admin, and optional SMTP settings. In production, use a unique secret manager value for `JWT_SECRET`, set `NODE_ENV=production`, and configure `CLIENT_URL` to the exact frontend origin.

## Build and deployment

Build the client with `npm run build`; Vite writes static assets to `client/dist`. Deploy the Express API as a Node service and the built client to a static host, or configure a reverse proxy to serve both from one site. Provision a MySQL database and user, set all runtime environment variables in the hosting platform, and run `npm run seed` once to create the first admin/profile and sample content.

Uploads are stored under `server/uploads` on the API host. The host must provide persistent storage and a backup strategy, or the upload route should be adapted to a managed object-storage service before using ephemeral/serverless hosting. Use HTTPS in production; the admin cookie is HTTP-only, strict same-site, and secure when `NODE_ENV=production`.

## Security notes

- Do not commit `.env`, admin passwords, SMTP credentials, or production secrets.
- Login and contact endpoints are rate limited. API writes and uploads require an authenticated admin.
- Uploads are restricted by file type and size. Configure reverse-proxy limits and persistent storage for production.
- Existing MongoDB data is not automatically copied. Export/import any records you need into the corresponding MySQL tables before switching a populated deployment.
- Internship employer/dates and project repository/live-demo links were not provided in the resume, so they are left unspecified. Add verified details in the admin dashboard when available.
