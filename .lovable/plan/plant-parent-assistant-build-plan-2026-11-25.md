# Plant Parent Assistant — Build Plan

A personal, single-user botanical "operating system" with a glassmorphism look (lime #C6FF00 on gray-green and charcoal), following your three reference images. It will be built in phases so each one works fully before the next starts.

## Phase 1 — Foundation and signature screens
- **Design system**: Space Grotesk + Manrope, your colour palette as theme colours, frosted glass cards (20–36px corners), pill buttons, circular progress rings, reduced-motion support.
- **Navigation**: floating glass top bar (Dashboard, My Plants, Scanner, Encyclopedia, Care Tasks, Health, Journal, Analytics) with search, notifications, settings and profile; bottom dock on mobile.
- **Private login**: one account just for you, no public sign-up. All data saved to Lovable Cloud with private photo storage.
- **Dashboard** (Ref 1 + Ref 2): gray-green hero with a generated photoreal mossy branch (white flowers, ferns), cut out so it floats behind glass cards; "YOUR PERSONAL PLANT UNIVERSE" heading, care-activity chart, Collection Overview, Care Index, Upcoming Care, Weather cards. Dark lower section with filter pills, plant carousel with care rings, today's tasks, urgent plants, recent scans, weekly calendar.
- **My Plants**: grid/list, search, filters (location, health, indoor/outdoor), sorting; add, edit, archive, delete; custom locations.
- **Add Plant**: three ways in (photo identification, pick from encyclopedia, manual), every field in your brief, then a suggested care schedule.
- **Plant detail page** (Ref 3): light background with grass edge, large isolated plant photo, scanning rings and hotspots, vertical photo selector, bento cards (Health, lime Growth chart, Smart Analysis, Upcoming Care, Environment, Recent Updates), tabs and quick actions. Only real recorded values are shown, no invented readings.

## Phase 2 — Intelligence
- **AI Scanner** (dark glass): camera, upload/drag-drop, multiple photos, scanning animation, progress. Two modes: identify a plant, analyse health. Results split into observed / possible / uncertain, with save-to-plant, create-plant and make-tasks actions. Runs on Lovable AI (vision model), so no key is needed.
- **Encyclopedia**: starter library of about 40 common species with full care sheets, categories, filters (light, water, difficulty, pet safety), plus "Add to My Plants". The AI can draft a care sheet for species not in the library, clearly marked as AI-generated.
- **Weather**: free Open-Meteo (no key), based on your location in Settings.

## Phase 3 — Care and tracking
- **Care Tasks**: today/upcoming/overdue/done, recurring and custom tasks, priorities, day/week/month calendar, complete/snooze/reschedule. Finishing a task writes to the plant's history. Watering reminders say "check soil" rather than giving fixed schedules.
- **Health Center**: health spread, active issues, treatment records with notes, progress and re-check dates, before/after photos.
- **Growth Journal**: photo timeline, height, leaf and flower counts, notes, before/after slider.
- **Analytics**: charts drawn only from your recorded data.
- **Notifications panel and Settings**: units, theme, locations, weather location, export/backup/delete data.

## Technical details
- Stack: TanStack Start (the platform's framework, used instead of Next.js), Tailwind v4, shadcn, Framer Motion, Recharts. The calendar is custom-built instead of FullCalendar so it matches the glass look.
- Lovable Cloud: tables for plants, locations, photos, tasks, activities, scans, health issues/treatments, growth entries, species, settings. Row-level security limits everything to the owner; a private storage bucket holds photos.
- AI calls go through server functions with a vision model on the Lovable AI Gateway. Results are stored with confidence and labels.
- The hero branch and plant images are AI-generated cutouts saved as hosted files. Real 3D models are left out (photoreal art looks better here); a gentle float and parallax add depth.
- Pl@ntNet or Perenual can be added later if you provide API keys. Otherwise the AI and the built-in library cover those features.
