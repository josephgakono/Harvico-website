# Chatbot NLU data

## Add a question in 2 minutes

1. Find the fact-backed route in `src/chatbot/knowledge.js` (or the crop/agriculture record under `src/chatbot/agri/`). Answers belong there, so the NLU corpus never invents features or contact details.
2. Add several natural phrasings to the matching object in `intents.js`, plus distinctive keywords and exclusions where useful.
3. Run `npm run generate:utterances`, `npm run lint:nlu`, and `npm run test:nlu`.
4. Add a labeled example to `tests/nlu.cases.json` when the phrase captures a regression or a new frame.

`lexicon.js`, `frames.js`, `social.js`, `typos.js`, `intents.js`, and `templates.js` are editable data/rules. Generated phrases live in `generated-utterances.js`; do not edit that generated file directly. Names entered by visitors remain in browser session storage only.
