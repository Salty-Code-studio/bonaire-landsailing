# TASK_STATE: Bonaire Landsailing Adventures mockup site

Goal: premium multipage mockup site (rebrand "Trade wind" direction from the mockup zip).
Phase: v4 (2026-11-28): home rebuilt to Mo's supplied mockup (slanted titles, adventure cards, photo bands, aerial finale) on top of v3: all 10 points of docs/design-review-v3-plan.md applied. Awaiting Mo feedback. Nothing committed or deployed.

Structure
- src/pages/*.html + src/partials/{head,header,footer}.html -> `node build.mjs` -> site/*.html
- site/css/site.css (single stylesheet; v3 overrides appended at the end), site/js/{site,home,tabs,faq,groups,book}.js
- Serve: `python3 -m http.server 8765 -d site`
- Pages: index, sessions, island-days, plan-your-visit, groups, about, faq, book

Decisions
- Brand: Sail Blue #283694, Orange (CTA only) #F39324, Lime #8DC141, Red #C83630, Ink #212121; Archivo Expanded (display + section titles only) + Barlow (everything functional); glass buttons; tri-stripe only on top bar and hero edges.
- Light only, warm neutral #F8F7F3, no navy blocks (client: "less dark"). Photo heroes on inner pages except FAQ and Book.
- Home: headline top-left with 12s push-in; guided plan bar (day, ages 8+, ages 3 to 7, how visiting) overlaps hero bottom and deep-links into book.html stage 2.
- "Your first hour" = clickable track plan (SVG simplified from track-aerial photo) with orange route per stage.
- Cruise pathway block on home; pier pickup button on Plan your visit.
- Sail device (img/sails-ghost.svg) used only twice: home closing CTA, crew section on About.
- Booking: 3 stages (visit, sail, checkout). Sessions filtered by group (kids 3 to 7 -> doubles, max 2; Wind & Waves 8 to 12; caving no kids, not cruise, max 6; private always). Hands off to Rezdy or WhatsApp.
- Footer credit "Design concept by Salty Code Studio" linked to https://saltycodestudio.com (all projects).
- Mo supplied 10 generated images (assets/generated/, site/img/gen-*.webp), used on home. Flag to client: they show generic karts, adults sharing a double, a monohull-style catamaran and open-sea snorkelling; gen-sunset-coast has a castle that is not on Bonaire. Real client photos still used on inner pages.
- Logo redrawn as SVG (site/img/logo-sails.svg): confirm against client's vector original.
- noindex + robots.txt Disallow.

Open questions for client
- Vector logo, Tripadvisor rating/count, gift-certificate amounts, sharper crew portraits (current ones max 361 to 514 px).
- Session length 60 vs 90 min; Wind & Waves minimum 6 or 8; caving minimum age (used 10+).
- Groups hero photo is only 1200 px wide; a larger original would be sharper.

v5 (2026-11-28/29), all built locally, nothing committed or deployed
- Home order: hero (press logos + Tripadvisor on photo) > Choose your adventure > Sailing minus the water (muted autoplay YouTube preview, youtube-nocookie, colour boost via CSS) > Your first hour (track plan) > Cruise block > Reviews > Photo bands > More islands (concept map) > Aerial finale.
- Island switcher in header (Bonaire open; Curaçao, Aruba, Sint Maarten "coming soon" are placeholders: confirm real expansion islands with client).
- New pages: gift-certificates.html (amounts = session prices + "own amount"; buy via Rezdy storefront or WhatsApp), terms.html (plain-English summary, links to full legal terms on current site).
- Sessions comparison: Single blokart highlighted as "Most popular".
- Booking: every step fits one laptop screen (checked 1280x800, 1366x768, 1440x900); Continue lives in the summary on desktop; combo days show split photos.
- Images: crew portraits re-exported from larger originals (team/*-v2.webp); six weak photos upscaled to 2400 px (*-hq.webp) with light colour pass. Press logos recut as white transparent PNGs (press/*-white.png). Stripe is now a smooth lime-orange-red gradient.

v6 (2026-11-29)
- Light/dark rhythm: .sec--dark (deep Sail Blue, stripe on top) on home track plan + reviews, About "We race, too", Plan "Wind". Adventure cards on a white band.
- Photo bands moved off home to Island days (#explore), sized to exactly one screen.
- Islands section compact (fits one 1440x900 screen); map coloured: ocean blues, islands in sail colours (Aruba red, Curaçao lime, Bonaire orange, Sint Maarten blue).
- Plan your visit simplified: strong hero overlay, no chips, one 4-column facts card (where/when/getting here/waiver) replaces map card; arrival tabs single column, duplicate van photos removed.

v7 (2026-11-29)
- New pages: shop.html (track shop items, Spreadshirt online shop, blokarts for sale, gift + Bloki Token), stories.html (blog index, 6 cards from real posts) + story-lennart.html (full article template). Shop in main nav (menu button below 1180px); Shop + Stories in footer.
- Island days rebuilt: two-panel chooser (book or see the day), then one section per day with booking card and numbered "how the day goes" steps. Order tabs replaced by one note. Photo bands removed from site.
- Booking deep links keep the chosen session (Wind & Waves now defaults to 8 guests); a "Booking X" note shows on step 1.
- Live wind (Open-Meteo, track coordinates, knots): widget on Plan your visit (now + 3-day opening-hours strip) and forecast for the chosen day on booking. js/wind.js.
- Shop photos have the client's old text overlays baked in: ask for clean product shots. Other blog cards link to current blog until migrated.

v8 (2026-11-29)
- Sessions: comparison first, then "Included with every session" (aligned), then session detail cards in one horizontal scroll row with arrows (data-hscroll in site.js).
- Home: "Sailing, minus the water" is now dark (feel-sec), track plan light; muted preview video asks YouTube for no captions.

v9 (2026-11-29)
- Home: first hour = one-screen timeline+map+panel (autoplay); cruise block trimmed and labelled for cruise passengers; duplicate text removed site-wide (resident/pickup on tiles, 45 min spec, Sessions gear row, Island days chooser facts, Plan waiver card).
- Reviews: Miss Green style card rail, crew photo removed, 8 real Tripadvisor reviews (5.0 / 705 as of 2026-11-29).
- Hero is a 3-photo crossfade carousel (rider, aerial fleet, karts); finale removed; Instagram photo strip (looping, links to @bonairelandsailing) above footer. Strip uses site photos, not live Instagram feed.
- First hour: real aerial track photo with stage pins (replaces drawn plan); step bar shows steps only; arrows on the photo sides. Video: sound on/off toggle (YouTube enablejsapi postMessage) instead of the sound modal.
- First time section: title "Your first time?", two equal columns (title/map left, step bar/photo right), map and photo same size and top, arrows centred on the photo, one Book button under the map.
- First time section: no animation (no autoplay, no moving route, no fades); stages change only on click.
- Island days: intro line removed; Caving panel + home Caving tile now use the real cave-entrance photo (old open-sea snorkel shots read as reef, not cave); Wind & Waves panel uses the catamaran image instead of the sunset monohull.
- Island days order: header, Wind & Waves details, Caving details, then the two photo tiles (Book only), then partners.
- Branded date picker (js/datepicker.js) replaces native date inputs on home bar + groups form: quick Today/Tomorrow/This weekend, past days off, weekend days tinted, keyboard + Esc. Footer is now dark (logo-sails-dark.svg).
- Hero slide 2 is now the real track aerial (no AI credits to generate an on-track image). Island days: caving section dark; partner link under each day; Instagram strip moved into footer partial (all pages except book).
- Island days: each day is a one-screen left/right split (story + booking left, vertical steps right).
- Island days: both days in one screen-height section split by a diagonal slash (Wind & Waves light left, Caving dark right, stripe on the slash); mobile stacks with slanted dark top. Partner lines kept per day.
- Island days: photo tiles removed; photo now at top of each half of the diagonal split; header slimmed.
- Home hero: press logos + Tripadvisor badge sit exactly midway between the booking bar and the hero bottom (equal gap above/below).
- Reviews rail auto-scrolls (loops, pauses on hover/focus/touch, off for reduced motion); arrows step one card; "All reviews on Tripadvisor" is now a simple underlined link.
