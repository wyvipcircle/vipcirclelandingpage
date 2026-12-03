# VIPCIRCLE

Next.js website for VIPCIRCLE with a homepage, About Us, and a grouped FAQ.

## Run locally

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run build` to verify the production build with Webpack, then `npm start` to serve it locally.

## Content and images

The homepage is at `/`, About Us at `/about-us`, and FAQ at `/faq`. Shared content is in `app/content.js`. Interest forms currently save details in the visitor’s browser. The policy links prepare email requests for the official documents.

The eight new editorial photos in `public/media` were created with built-in ImageGen and optimized to WebP. They depict a fictional golden-umbrella beach club hero (`home-coast.webp`), a teak cabana lunch (`about-cabana.webp`), a black-and-white flash party (`faq-party.webp`), friends at an informal Bali meetup (`bali-origins.webp`), a handshake in a meeting room (`shared-idea.webp`), a creator group selfie (`creator-friends.webp`), a surfer in a turquoise barrel (`surf-bali.webp`), and an oceanside beach club gathering (`lifestyle-club.webp`).

## Staff content management

Open `/admin` on the same domain as the website. The Super Admin and Admins use **Admin accounts** to create, edit, reset passwords, deactivate, reactivate, and delete Admin accounts. The Super Admin account is managed through the server environment settings. Admins sign in with their own email and password to edit and publish content. The content editor publishes one section at a time directly to the website. The existing layout and animations stay in place.

The editor includes the hero and major text and image fields, eight client-logo slots, VIP Community cards, FAQ questions and answers, and footer contact information. The detailed partnership FAQs share content between the homepage and the FAQ page. Logos and photos accept JPEG, PNG, WebP, or AVIF up to 4 MB per image and 8 MB per save. Files are converted to WebP and stored in the database, so an app redeployment preserves them.

### Enable it on Hostinger

Run the app as a Node.js web app on the existing domain. Add a MySQL database and configure these **server-side** values in the website’s Environment variables. The database user needs permission to create tables and read and write the CMS database.

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=your_full_database_name
DB_USER=your_full_database_user
DB_PASSWORD=your_database_password
CMS_ADMIN_EMAIL=owner@example.com
CMS_ADMIN_PASSWORD_HASH=your_generated_hash
```

You can use a `mysql://` `DATABASE_URL` in place of the five `DB_*` variables. Run `npm run cms:password` in your terminal to generate an owner password and its hash. Save the password privately and enter only its hash in the server setting. Keep these values out of Git. Restart the Node.js app after adding them, then sign in at `/admin`.

The app creates its tables on the first database connection. The public pages can still render their bundled content before the database is configured. Back up the database to preserve published content, images and staff accounts. For local development use the same variables in `.env.local` with a local MySQL or MariaDB instance.
