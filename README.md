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
