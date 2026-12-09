import { questionCues, lemmas } from './lexicon.js'

export function detectQuestionType(text) {
  for (const [type, cues] of Object.entries(questionCues)) if (cues.some((cue) => text === cue || text.startsWith(`${cue} `))) return type
  return /\?$/.test(text) ? 'yesno' : 'statement'
}

export function detectLemmas(text) {
  const padded=` ${text} `
  return Object.entries(lemmas).filter(([, words]) => words.some((word) => padded.includes(` ${word.toLowerCase()} `))).map(([lemma]) => lemma)
}

export const frameRules = [
  { qtype: 'who', lemma: 'BUILD', entity: ['APP','WEBSITE','ORG','BOT'], intent: 'developer' },
  { qtype: 'who', lemma: 'FOUND', entity: ['ORG'], intent: 'founders' },
  { qtype: 'who', lemma: 'FOUND', entity: ['FOUNDER'], intent: 'founders' },
  { qtype: 'who', lemma: '*', entity: ['FOUNDER'], intent: 'founders' },
  { qtype: 'who', lemma: '*', entity: ['DEVELOPER'], intent: 'developer' },
  { qtype: 'how', lemma: 'WORK', entity: ['ORG','APP','WEBSITE'], intent: 'how-it-works' },
  { qtype: 'how', lemma: 'ACQUIRE', entity: ['APP'], intent: 'app' },
  { qtype: 'yesno', lemma: 'ACQUIRE', entity: ['APP'], intent: 'app' },
  { qtype: 'how-much', lemma: 'COST', entity: ['ORG','APP','PRICE'], intent: 'pricing' },
  { qtype: '*', lemma: 'CONTACT', entity: ['FOUNDER','PERSON'], intent: 'contact-founders' },
  { qtype: '*', lemma: 'CONTACT', entity: ['ORG','SUPPORT'], intent: 'contact' },
  { qtype: 'how', lemma: 'SELL', entity: ['ROLE','CROP'], intent: 'farmers' },
  { qtype: 'how', lemma: 'BUY', entity: ['ROLE','CROP'], intent: 'buyers' },
]

export function matchFrame(qtype, detectedLemmas, entities) {
  return frameRules.find((frame) => (frame.qtype === '*' || frame.qtype === qtype) && (frame.lemma === '*' || detectedLemmas.includes(frame.lemma)) && frame.entity.some((kind) => entities.some((entity) => entity.type === kind))) || null
}
