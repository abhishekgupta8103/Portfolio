# Abhishek Gupta — Full-Stack Developer Portfolio

Responsive React portfolio with an editorial visual system, portrait-led hero, searchable project listing, resume, contact form, and an Express/Mongoose API for project, contact, analytics, and admin endpoints.

## Project layout

```text
client/       React, Vite, Tailwind CSS, Framer Motion
api/          Node.js, Express, Mongoose, MongoDB, JWT admin API
server/       Existing Spring Boot implementation retained from the original project
docs/         Architecture and improvement notes
```

The client uses the Node API in `api/` by default. The original Java service is retained but is not needed to run the current site.

## Run locally (Windows PowerShell)

Prerequisites: Node.js 20.19+ (or 22.12+), MongoDB local or Atlas.

1. From `C:\Coding\Projects\FORMA-Portfolio` (the project root), install both workspace packages:

   ```powershell
   npm install
   ```

2. Start MongoDB. Configure the API environment:

   ```powershell
   Copy-Item .\api\.env.example .\api\.env
   notepad .\api\.env
   ```

   Set unique `JWT_SECRET` (at least 32 characters) and `ADMIN_PASSWORD` (at least 12 characters). Start the API:

   ```powershell
   npm run dev:api
   ```

   The API listens on `http://localhost:8080`.

3. In a second terminal, start the frontend from the project root:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:5173`. The admin interface is at `/admin`.

   The frontend can also be started with `npm run dev` inside `client/`.

The supplied resume and original portrait are stored under `client/public/`; the site displays an optimized transparent WebP cutout of the portrait. The public LinkedIn URL is left unset because it was not supplied; project repository and live-demo links are only shown when actual URLs are configured.

## Contact email

Contact submissions are saved in MongoDB. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `CONTACT_EMAIL_TO` in `api/.env` to send email notifications. Until SMTP is configured, the form explicitly reports that the message was saved but notification email was not sent.

## Production

- Use an authenticated MongoDB deployment and unique secrets.
- Set `CORS_ALLOWED_ORIGINS` to the exact deployed frontend origin.
- Set `VITE_API_BASE_URL` in the client environment to the deployed API base URL.
- Configure SMTP credentials through the hosting provider's secret manager.
- Build the frontend with `npm run build` in `client/`.
- Deploy behind HTTPS.
