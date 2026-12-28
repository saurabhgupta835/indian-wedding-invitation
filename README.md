# Interactive Indian Wedding Invitation

A mobile-first digital shaadi invitation website — guests open one link on
WhatsApp and scroll through the celebration. Built with plain HTML, CSS and
JavaScript: no build step, no backend, free to host.

![No build step](https://img.shields.io/badge/build-none-green)
![Hosting](https://img.shields.io/badge/hosting-GitHub%20Pages-blue)

## Features

- **Slide-to-unfold cover** — red corset-ribbon cover with animated curtains
  opening to reveal the couple (tap-to-open and keyboard accessible too)
- **Personalised greeting** — share `?to=Sharma+Family` and the cover says
  *"Dear Sharma Family, you are invited"*
- **Our Invitation** — bride & groom cards with parents' names
- **Scratch-to-reveal Save the Date** — gold-foil scratch card (canvas),
  with a no-scratch reveal button
- **Live countdown** to the wedding moment, **Add to calendar** (.ics) and
  **Google Maps directions**
- **Our Memories** photo gallery with lightbox
- **The Celebrations** — Mehendi, Haldi, Sangeet and Wedding cards with
  time, venue, dress code and per-event calendar download
- **WhatsApp RSVP** — name, guest count and attending choice sent in one tap
- **Our Love Story** timeline, **Wishes Wall** (guests add blessings),
  **Digital Shagun** UPI envelope with copy button, and a **Share** button
- **Bottom navigation**, **night theme** toggle, marigold garland, rotating
  mandala, gold-shimmer names and flip countdown
- Petal-confetti bursts, scroll-reveal animations and synthesized
  tanpura-style music that starts when the invitation opens (no copyrighted audio)

## Make it yours

Everything editable lives in **`config.js`** — names, parents, dates, city,
venues, events, dress codes, memories and the WhatsApp RSVP number:

```js
window.WEDDING_CONFIG = {
  bride: "Ananya",
  groom: "Rohan",
  weddingDateTime: "2027-02-13T19:00:00+05:30",
  whatsappNumber: "919876543210", // country code + number, digits only
  // …
};
```

To use real photos, drop them in a `photos/` folder and set each memory's
`image` in `config.js`, e.g. `image: "photos/1.jpg"`. Leave `image` empty to
keep the illustrated placeholder card.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or simply open `index.html` in a browser.

## Deploy free on GitHub Pages

1. Push this folder to a GitHub repository.
2. Repository **Settings → Pages → Build and deployment**:
   Source = *Deploy from a branch*, Branch = `main`, Folder = `/ (root)`.
3. Your invitation goes live at
   `https://<username>.github.io/<repository>/`
4. Share it on WhatsApp, personalised per family:
   `https://<username>.github.io/<repository>/?to=Sharma+Family`

Netlify Drop, Vercel and Cloudflare Pages work the same way — it is a
static site.

## Project structure

```
index.html   Page structure and sections
styles.css   Maroon / red / gold / ivory design system
script.js    Cover, scratch card, countdown, gallery, RSVP, petals, music
config.js    ← Edit this: all names, dates, venues and events
```

## Licence

MIT — free to use, customise and share. Use your own photos and music you
have the rights to.
