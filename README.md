# Developer portfolio

A responsive React portfolio with a MongoDB-backed Express API and a protected content-management dashboard. The starter profile and projects are fictional examples; update them before publishing.

## Stack

- **Client:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide, Axios, React Hook Form
- **API:** Node.js, Express, Mongoose, JWT in an HTTP-only cookie, bcrypt, Multer, Nodemailer
- **Database:** MongoDB

## Requirements

- Node.js 20.19 or newer and npm
- MongoDB locally or a MongoDB Atlas connection string

## Local setup

1. Copy `.env.example` to `.env`. Set a real MongoDB URI, a random `JWT_SECRET` of at least 32 characters, and a unique admin email/password (the password must be at least 12 characters). Never use the example values in a public deployment.
2. Install dependencies from the project root:

   ```sh
   npm install
   ```

3. Ensure MongoDB is running, then load the development admin and starter portfolio:

   ```sh
   npm run seed
   ```

   Seeding is safe to repeat: it updates the admin/profile and only inserts sample collections when they are empty.

4. Start the API and Vite client in separate terminals:

   ```sh
   npm run dev:server
   npm run dev:client
   ```

5. Open `http://localhost:5173`. The admin login is at `http://localhost:5173/admin/login`, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

The client uses `http://localhost:5000/api` by default. Set `VITE_API_URL` in `client/.env` to the public API base URL when the API is hosted elsewhere. Keep the frontend and API on the same site (for example, through a reverse proxy) so the strict same-site admin cookie is sent.

## Portfolio and admin

- Public content is loaded from the API; if the API is unavailable, the client displays bundled starter content.
- From `/admin`, manage projects, skills, experience, education, services, testimonials, personal details, and contact form messages.
- Records can be added, edited, and removed in the dashboard. The content editor accepts JSON matching the fields in the relevant Mongoose model. Use **Upload image** to upload profile, project, or testimonial images (JPEG, PNG, WebP, or GIF; maximum 5 MB).
- The resume route at `/resume` renders the current portfolio details; select **Save as PDF** and choose “Save to PDF” in the browser print dialog.
- Public API reads are available at `/api/portfolio`, `/api/projects`, `/api/skills`, `/api/experience`, `/api/education`, `/api/services`, and `/api/testimonials`. Admin mutations require the login cookie. Contact messages can be submitted at `POST /api/contact`; admin-only message listing is `GET /api/contact`.
- Contact messages are stored even when SMTP is not configured. Configure the `SMTP_*`, `MAIL_FROM`, and `CONTACT_TO_EMAIL` variables to send email notifications. The form response indicates when email notification is unavailable.

## Environment variables

See `.env.example` for the required database, API, client-origin, JWT, seed-admin, and optional SMTP settings. In production, use a unique secret manager value for `JWT_SECRET`, set `NODE_ENV=production`, and configure `CLIENT_URL` to the exact frontend origin.

## Build and deployment

Build the client with `npm run build`; Vite writes static assets to `client/dist`. Deploy the Express API as a Node service and the built client to a static host, or configure a reverse proxy to serve both from one site. Set all runtime environment variables in the hosting platform and run `npm run seed` once to create the first admin/profile and sample content.

Uploads are stored under `server/uploads` on the API host. The host must provide persistent storage and a backup strategy, or the upload route should be adapted to a managed object-storage service before using ephemeral/serverless hosting. Use HTTPS in production; the admin cookie is HTTP-only, strict same-site, and secure when `NODE_ENV=production`.

## Security notes

- Do not commit `.env`, admin passwords, SMTP credentials, or production secrets.
- Login and contact endpoints are rate limited. API writes and uploads require an authenticated admin.
- Uploads are restricted by file type and size. Configure reverse-proxy limits and persistent storage for production.
- Replace all sample identity, profile, testimonial, and project data/links before launch.
