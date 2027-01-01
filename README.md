# Daniel Hughes Tattoos

Source for [danhughestattoos.co.uk](https://danhughestattoos.co.uk), deployed with Vercel from the `main` branch.

## Website

A small, static website for a private tattoo studio in South London.

- `index.html` — responsive homepage with hero, types of work, three-step approach, studio information and project enquiry links.
- `enquire.html` — existing three-stage tattoo enquiry, including consent and secure submission to the existing backend.
- `privacy.html` — existing privacy notice.
- `site.css` — shared structural layout, typography, responsive navigation, rounded surfaces and form-page styles.
- `modular.css` — shared responsive layout, typography and component system.
- `dark-premium.css` — final graphite, warm-white and restrained stone-accent theme, loaded last across the homepage, enquiry, privacy and aftercare pages.
- `site-nav.js` — closes the mobile menu when a link is chosen or Escape is pressed.
- `backend/` — existing private enquiry intake implementation.

The site remains static HTML with no framework or build step. Google Fonts are loaded for the display and body typefaces.

## Design system

- INKSIGHTS-inspired deep navy and graphite surfaces with turquoise/mint accents, Poppins typography, subtle ambient glow and rounded modular cards.
- Homepage follows a structured journey: hero and selected artwork, trust points, project types, interactive project stages, portfolio, studio information, resources, FAQs and a clear enquiry CTA.
- Hero artwork selector and project-stage explorer are lightweight, accessible interactions in `site-interactions.js`.
- `inksights-system.css` provides the shared visual layer across homepage, enquiry, privacy and aftercare.
- The existing three-stage enquiry form, Supabase intake endpoint, request payload, validation, consent and privacy wording remain in place.
- The site remains static HTML with no framework or build step.

## Release checklist

1. Check homepage, enquiry, privacy and aftercare pages at 320px, 390px, 768px and desktop widths.
2. Test header/footer anchors, mobile menu, keyboard access and enquiry CTAs.
3. Test all three enquiry form stages in a safe environment; do not send dummy customer enquiries to production.
4. Verify Vercel preview build and production domain mapping.
5. Confirm real portfolio imagery before public launch.
6. Confirm the intended indexing and robots policy before production release.

The enquiry submission script, Supabase endpoint, existing consent text and privacy notice body should remain unchanged by visual-only edits.
