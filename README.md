# Harvico

Harvico is a website for an agricultural marketplace in Kenya, connecting farmers with buyers and wholesalers. It introduces the platform, explains its mission, answers common questions, and helps visitors contact the team.

**GitHub repository description:** A Kenya-focused agricultural marketplace connecting farmers, buyers, and wholesalers.

## Pages

- `/` — Home and marketplace overview
- `/about` — Harvico’s story, vision, and mission
- `/help` — Frequently asked questions
- `/contact` — Contact details and an email-draft form

## Built with

- React 19
- Vite 8
- Plain CSS

## Run locally

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Vite prints the local URL in the terminal (usually `http://localhost:5173`).

## Build

Create the production site in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deploy to Vercel

Import the repository into Vercel and use the Vite defaults:

- Build command: `npm run build`
- Output directory: `dist`

The included `vercel.json` rewrites page requests to `index.html`, so direct visits and refreshes on routes such as `/about` work with this single-page app.

## Contact

- General enquiries: [info@harvico.co.ke](mailto:info@harvico.co.ke)
- App support: [harvico.support@harvico.co.ke](mailto:harvico.support@harvico.co.ke)

The contact form opens a prefilled email in the visitor’s email app; it does not send messages directly from the website.

## Chatbot

Mavuno is an offline, browser-only assistant for Harvico and Kenyan farming questions. The chatbot is lazy-loaded and does not send conversation text to a server. Session chat is kept in `sessionStorage`; unanswered and downvoted prompts are stored locally in `localStorage`.

Files live in `src/chatbot/`:

- `Chatbot.jsx` and `chatbot.css`: launcher, dialog, cards and responsive UI.
- `knowledge.js`: Harvico facts, team, intents, safety TODOs and starter suggestions.
- `engine.js` and `nlp.js`: intent matching, Swahili/Sheng normalization, agriculture answers and safety handling.
- `nlu/`: editable entity lexicon, frames, language-aware social responses, typo map, 176 route intents and generated utterances.
- `agri/`: crop, pest, practice, livestock, glossary and pesticide safety modules.
- `siteContent.js`: FAQs shared by the Help page and Mavuno.
- `intent-tests.mjs`: question-to-intent checks, including more than 40 agriculture prompts.

To add or edit an intent, add an entry to `intents` in `knowledge.js` with a unique `id`, example `patterns`, useful `keywords`, a concise `text` answer and optional `follow`, `links`, `contact`, `founderCards` or `handoff` fields. Use structured data for links and cards; do not put HTML in answer text. For FAQs, update `siteContent.js` so the page and chatbot stay in sync.

The team names and roles in `knowledge.js` come from the confirmed team addendum. To change which personal team contact details appear in founder cards, set `facts.settings.showFounderPersonalContacts` to `false`; the cards then show only company contacts. Do not add unconfirmed bios or titles. Fees, payments, delivery, support hours, social links and legal page details remain marked as TODOs and are handed off rather than guessed.

Run `npm run test:chatbot` for the original intent checks. Run `npm run test:nlu` for the 758 labeled cases, 1,488 first-name property checks and generated typo perturbations; `npm run lint:nlu` checks the corpus; `npm run generate:utterances` regenerates its phrase list; and `npm run build:nlu-cases` rebuilds the labeled corpus. In development, `window.__hvChatMisses()` prints locally saved unanswered prompts and candidate scores, and the console lists unfilled knowledge TODOs.
