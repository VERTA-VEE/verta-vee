# Verta frontend (React + Vite)

Phone-first career guide for JSS and SSS students. Works on desktop too.

## Run it on your computer

You need Node.js 18 or newer (check with `node -v`).

```bash
npm install     # first time only
npm run dev     # open the address it prints, usually http://localhost:5173
npm test        # walks through the main journeys with a pretend backend
npm run build   # makes the real files for hosting, in dist/
```

**It talks to the live backend**, so an account you create here is a real account.
To use a backend on your own computer instead, copy `.env.example` to `.env`.

## How the test works

- **Juniors (JSS)** rate 21 activities and get a department suggestion.
- **Seniors (SSS)** pick their department, rate its activities, and see its course groups ranked. They are never pointed to another department.
- If a department does not have all its questions yet, its seniors see a note and their courses. Their one attempt is not used. The test opens by itself once the questions are loaded.

What the backend sends and expects is in `docs/API.md`.

## Where things are

```
src/
  App.jsx             all the routes (pages)
  styles.css          colours and look. Colours are at the top
  config/settings.js  department names on screen, minimum password length
  config/launch.js    launch wording and date, and a switch that closes sign up until then (off)
  content/landing.js  words on the landing page
  api/client.js       every call to the backend, in one place
  components/         shared pieces: buttons, fields, loading and error screens
  pages/              one file per screen
  test/               the pretend backend used by the tests
```

## Built but switched off

Olu chat (`pages/Olu.jsx`), Scholar and payment (`pages/Scholar.jsx`) and the launch countdown
(`components/LaunchCountdown.jsx`) are not linked from any page yet.
