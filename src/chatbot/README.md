# Mavuno chatbot knowledge

The assistant reads structured data from `knowledge.js` and the agriculture modules in `agri/`. Answers are rendered as React text and approved rich blocks; never add HTML strings or arbitrary external link targets.

## Intent schema

```js
{
  id: 'delivery',
  patterns: ['how does delivery work', 'do you deliver'],
  keywords: ['delivery', 'transport', 'shipping'],
  text: 'I don’t have confirmed delivery details yet. Contact the Harvico team to check.',
  follow: ['contact'],
  contact: true,
}
```

`id`, `patterns`, `keywords` and `text` are required. Supported optional fields include `sw` (Swahili answer), `steps`, `links` (only `/`, `mailto:`, `tel:` or `https:` targets), `contact`, `founderCards`, `founder` and `handoff`. Unknown business facts belong in `facts` as TODOs; the user-facing answer must say the information is not confirmed and offer a handoff.

## Add a question and answer

1. Add the new intent to the `intents` array in `knowledge.js`.
2. Add realistic English and, when available, Swahili patterns. Include common phone-typed misspellings only when useful.
3. Add the question and expected intent ID to `intent-tests.mjs`.
4. Run `npm run test:chatbot` and keep accuracy at or above 90%.
5. For facts shown on the Help page, edit the shared `siteContent.js` FAQ data instead of duplicating a separate answer.

## Team and farming content

Founder and developer names and roles are sourced from the confirmed addendum. Do not infer bios or personal history. `settings.showFounderPersonalContacts` controls whether personal emails, phones and Joseph’s LinkedIn appear in founder cards.

Agriculture content belongs in `agri/crops.js`, `agri/problems.js`, `agri/practices.js` or `agri/livestock.js`. Keep advice general, flag regional variation, add the extension referral line, and use the shared pesticide safety text for pesticide answers. Never add a chemical dose, mixing recipe, price or earnings promise.
