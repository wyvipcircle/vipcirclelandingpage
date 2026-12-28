# VIPCIRCLE

Next.js website for VIPCIRCLE with a homepage, About Us, and a grouped FAQ.

## Run locally

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run build` to verify the production build with Webpack, then `npm start` to serve it locally.

## Content and images

The homepage is at `/`, About Us at `/about-us`, and FAQ at `/faq`. Shared content is in `app/content.js`. The policy links prepare email requests for the official documents.

The eight new editorial photos in `public/media` were created with built-in ImageGen and optimized to WebP. They depict a fictional golden-umbrella beach club hero (`home-coast.webp`), a teak cabana lunch (`about-cabana.webp`), a black-and-white flash party (`faq-party.webp`), friends at an informal Bali meetup (`bali-origins.webp`), a handshake in a meeting room (`shared-idea.webp`), a creator group selfie (`creator-friends.webp`), a surfer in a turquoise barrel (`surf-bali.webp`), and an oceanside beach club gathering (`lifestyle-club.webp`).

## Landing page applications

VIP Stay guest registrations, Influencer applications, Vendor applications, and property partner applications go to **Applications** in the separate dashboard at `admin.vipcircle.ai`.

1. In the Supabase project used by the dashboard, apply `202611260023_vip_landing_intake.sql` from [vipcircle-admin](https://github.com/wyvipcircle/vipcircle-admin) before deploying the updates.
2. In the Hostinger environment settings for the landing page, set `SUPABASE_APPLICATIONS_URL` and `SUPABASE_APPLICATIONS_PUBLISHABLE_KEY` to the values used by `dist/config.js` in the admin repository. Use the publishable key.
3. Push both repositories and deploy their updates. Submit a test application and check it in **Applications → Pending review**. After recording a decision, use the draft email link to contact the applicant.

The existing MySQL configuration powers the landing page editor. Application records use the Supabase database of the operational dashboard.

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

### Website booking simulations

Apply the admin repository migration `202612110031_vip_direct_website_bookings.sql` and deploy its Bookings UI. Set `VIP_BOOKINGS_SUPABASE_URL` and `VIP_BOOKINGS_SUPABASE_SECRET_KEY` server-side to connect to that same Supabase project. Each bookable website property must match exactly one property name in Bookings, ignoring letter case and surrounding spaces.

Apply the admin repository migration `202612110033_vip_booking_review.sql` for website simulations to create confirmed IDR bookings. Simulations do not confirm actual payment or generate referral commissions.

Apply `202612110034_vip_booking_types.sql` from the admin repository before deploying the three-type Bookings dashboard and checkout. In-house IDR Lifestyle checkouts record standalone experience simulations. Packages that redirect to an external provider use that provider’s checkout.

### VIP Stay maps and driving estimates

The base map uses OpenFreeMap vector tiles. To enable road distance and drive-time estimates in booking, set the server-only `VIP_OPENROUTESERVICE_API_KEY` variable in the Hostinger dashboard for the landing app and restart it. Use the Standard key from the [HeiGIT Account dashboard](https://account.heigit.org/). The endpoint accepts published Bali villa pins and verified venue pins or curated destinations. When routing is unavailable, the guest sees a rough planning range and a link to directions.

The [vendor map preview](/vip-lifestyle/map-preview) shows illustrative locations for published vendors with missing or unverified pins. It leaves operational coordinates unchanged and hides directions for preview pins.
