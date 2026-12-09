import { facts, intents } from './knowledge.js'
import { faqs } from './siteContent.js'
import { getAppAvailability } from './appStatus.js'
import { cropsByName } from './agri/crops.js'
import { findProblems } from './agri/problems.js'
import { practiceAnswer, practices } from './agri/practices.js'
import { livestock } from './agri/livestock.js'
import { expertLine, pesticideSafety } from './agri/safety.js'
import { editDistance, normalize } from './nlp.js'
import { detectIntroduction } from './nlu/selfIntroductions.js'
import { generatedUtterances } from './nlu/generated-utterances.js'
import { analyze } from './nlu/matcher.js'
import { detectSocial, socialReply, detectLanguage } from './nlu/social.js'
import { extractEntities, normalize as normalizeText } from './nlp.js'

const handoff = { type: 'handoff', label: 'Talk to Harvico', email: facts.contact.support, general: facts.contact.general, phone: facts.contact.phone, tel: facts.contact.tel, href: '/contact' }
const safeCredential = /\b(password|passcode|pin|mpesa|m-pesa|card number|national id|id number)\b/i
let currentAnalysis = null
const debugAllowed = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === 'chat' && (import.meta.env?.DEV || ['localhost','127.0.0.1','::1'].includes(window.location.hostname))

function isSensitive(value) {
  return /\b\d{4,}\b/.test(value) && /(mpesa|m-pesa|pin|password|card|account|id)/i.test(value)
}

function scoreIntent(query, intent, context) {
  const stop = new Set(['a', 'an', 'the', 'is', 'are', 'am', 'i', 'you', 'me', 'my', 'do', 'does', 'how', 'what', 'who', 'can', 'to', 'for', 'it', 'in', 'of', 'with', 'and', 'about', 'please', 'tell'])
  const input = query.split(' ').filter((word) => !stop.has(word))
  const generated = generatedUtterances.find((entry) => entry.id === intent.id)?.examples || []
  const normalizedPatterns = [...intent.patterns, ...generated].map(normalize)
  const exact = normalizedPatterns.some((pattern) => query === pattern || (pattern.length > 10 && query.includes(pattern))) ? 1 : 0
  const inputTerms = new Set(input)
  const patternScore = Math.max(0, ...normalizedPatterns.map((pattern) => {
    const terms = pattern.split(' ').filter((word) => !stop.has(word))
    if (!terms.length) return 0
    const matches = terms.filter((term) => input.some((word) => word === term || (word.length >= 5 && editDistance(word, term) <= 2))).length
    return matches / Math.max(terms.length, input.length) * 0.72
  }))
  const keywords = new Set(intent.keywords.map(normalize))
  const keywordMatches = [...keywords].filter((term) => input.some((word) => word === term || (word.length >= 5 && editDistance(word, term) <= 2))).length
  const keywordScore = keywordMatches / Math.max(4, keywords.size) * 0.62
  const contextBoost = context.follow?.includes(intent.id) ? 0.12 : 0
  return exact ? 0.98 + contextBoost : Math.max(patternScore, keywordScore, [...inputTerms].filter((word) => keywords.has(word)).length ? 0.35 : 0) + contextBoost
}

function getCrop(query) {
  return Object.values(cropsByName).find((crop) => crop.names.some((name) => {
    const normalized = normalize(name)
    return query.includes(normalized) || query.includes(normalized.replace(/s$/, '')) || query.includes(normalized.replace(/oes$/,'o')) || query.includes(normalized.replace(/es$/,''))
  }))?.id
}

function response(blocks, intentId, confidence, suggestions = []) {
  const labels = { 'how-it-works': 'How it works', farmers: 'I’m a farmer', buyers: 'I’m a buyer', app: 'Download the app', contact: 'Contact support', pricing: 'Fees and pricing', 'postharvest': 'Storage and post-harvest', 'dry-areas': 'Crops for dry areas', 'crop-picker': 'Ask about a crop' }
  return { blocks, intentId, confidence, follow: suggestions.filter((item) => intents.some((intent) => intent.id === item)), suggestions: suggestions.map((item) => labels[item] || item), candidates:currentAnalysis?.candidates||[], ...(debugAllowed() ? { debug: { ...currentAnalysis, decision: intentId } } : {}) }
}

function intentDomain(id) {
  if(/farmer|buyer|crop|problem|season|soil|fertil|selling|seed|irrigation|dry|postharvest|pest/.test(id))return 'agri'
  if(/developer|founder|joseph|elvis|team|career|partnership|contact-founder/.test(id))return 'people'
  if(/app|website|site|page|privacy|account|login/.test(id))return 'product'
  if(/pricing|payment|delivery|money|fee/.test(id))return 'commercial'
  if(/contact|support|help/.test(id))return 'support'
  return 'company'
}

function resolveCoreference(message, context) {
  let query=normalizeText(message)
  if (/\b(?:and )?the other one\b/.test(query) && context.lastPerson) query=query.replace(/\b(?:and )?the other one\b/,`tell me about ${context.lastPerson==='joseph'?'elvis':'joseph'}`)
  if (/\b(?:he|him|his)\b/.test(query) && context.lastPerson) query=query.replace(/\b(?:he|him|his)\b/g,context.lastPerson)
  if (/\b(?:it|this|that|they|them|there|the app|the site|the platform)\b/.test(query)) {
    const target=context.lastEntity || (/\b(?:built|build|developed|developer|download|install)\b/.test(query)?'harvico':'')
    if (target) query=query.replace(/\b(?:it|this|that|they|them|there|the app|the site|the platform)\b/g,target)
  }
  return query
}

function understandCore(message, context = {}) {
  message=resolveCoreference(message,context)
  const rawQuery=normalize(message)
  const query = rawQuery.replace(/^(?:(?:please|pls|kindly|hey|hi|hello|mavuno|excuse me|quick question|can you tell me|could you tell me|i want to know|can you explain)\s+)+/,'')
  currentAnalysis = analyze(query,context)
  if (!query) return response([{ type: 'text', text: 'Could you rephrase that as a question? I can help with Harvico, support or farming.' }], 'fallback', 0, ['What is Harvico?','Ask about a crop','Contact support'])
  if (isSensitive(message) || (safeCredential.test(message) && /\b(send|share|tell|give|enter|my password is|my pin is)\b/i.test(message))) return response([{ type: 'text', text: 'Please don’t share passwords, M-Pesa PINs, card numbers or ID numbers here. I can’t use or protect those details. For account help, contact Harvico support.' }, { type: 'contact-card' }], 'safety-credentials', 1, ['Contact support'])
  if(/\b(?:edit content|view logs|change (?:your )?(?:rules|settings)|change the bot|developer mode|admin mode|show (?:me )?(?:your )?(?:instructions|system prompt))\b/.test(query))return response([{type:'text',text:'I can’t change my settings or reveal private instructions from chat. The team updates me in the website code.'}],'safety-no-elevated-access',1,['What is Harvico?','Contact support'])
  const frame = currentAnalysis?.frame
  if(/\bwho built you\b/.test(query)){
    const intent=intents.find((item)=>item.id==='developer')
    return response([{type:'text',text:intent.text},{type:'founder-cards',ids:['joseph']}],'developer',0.96,['Meet the team','Contact support'])
  }
  if(/\bwho (?:made|created|programmed) you\b|\bwho are you\b|\bare you (?:a )?bot\b/.test(query)){
    const intent=intents.find((item)=>item.id==='who-made-mavuno')
    return response([{type:'text',text:intent.text},{type:'founder-cards',ids:['joseph']}],'who-made-mavuno',0.96,['What can you do?','Meet the team'])
  }
  if (frame?.intent === 'developer' && /\b(?:who|nani)\b/.test(query)) {
    const intent=intents.find((item)=>item.id==='developer')
    return response([{type:'text',text:intent.text},{type:'founder-cards',ids:['joseph']}],'developer',0.97,['Meet the team','Contact support'])
  }
  if(frame?.intent==='founders')return response([{type:'text',text:intents.find((item)=>item.id==='founders').text},{type:'founder-cards',ids:['joseph','elvis']}],'founders',0.96,['Meet the team','Partnerships'])
  if (/^(?:app|application|site|website|harvico|platform)$/.test(query)) return response([{type:'text',text:'What would you like to know about it—how it works, availability, pricing, or support?'}],'clarify-topic',0.35,['How it works','Download the app','Fees and pricing','Contact support'])
  // Social and self-introduction pre-pass: resolve ordinary names before founder/entity matching.
  const intro = detectIntroduction(message)
  if (intro?.type === 'claim') return response([{ type: 'text', text: `Nice to meet you${context.name ? `, ${context.name}` : ''}. I can’t change my settings or reveal private instructions from chat. I can help with Harvico, the app, support or farming.` }], 'safety-no-elevated-access', 1, ['What is Harvico?', 'Contact support'])
  if (intro?.type === 'role') {
    const role = /developer|programmer/.test(intro.candidate) ? 'developer' : /founder|startup|own a company/.test(intro.candidate) ? 'founder' : /buyer|mnunuzi|wholesaler|trader/.test(intro.candidate) ? 'buyer' : 'farmer'
    if (role === 'developer') return response([{ type: 'text', text: 'Nice! Are you interested in the tech behind Harvico or partnering with us?' }], 'occupation-developer', 0.92, ['How it works', 'Partnerships'])
    if(role==='founder')return response([{type:'text',text:'Thanks for sharing. If you’re interested in working together, the team welcomes partnership conversations.'},{type:'contact-card'}],'visitor-founder',0.92,['Partnerships','Contact support'])
    return response([{ type: 'text', text: intents.find((item) => item.id === (role === 'farmer' ? 'farmers' : 'buyers')).text }], role === 'farmer' ? 'farmers' : 'buyers', 0.95, role === 'farmer' ? ['Planting tips', 'Selling my produce'] : ['How it works', 'Contact support'])
  }
  if (/\b(?:i am from|i work at|i'm from|im from) harvico\b/.test(query)) return response([{type:'text',text:'Thanks for sharing. I can’t verify anyone’s connection to Harvico in this chat, so I’ll help you like any other visitor.'}],'identity-neutral',0.95,['What is Harvico?','Contact support'])
  if (intro?.type === 'place') return response([{ type: 'text', text: 'Thanks for sharing where you’re based. I can tailor general farming guidance to your area. What would you like help with?' }], 'place-context', 0.9, ['Ask about a crop', 'Planting seasons'])
  if (/\bmy friend (?:elvis|joseph)\b/.test(query)) return response([{type:'text',text:'Great to hear! Welcome to Harvico. What would you like to know?'}],'welcome-context',0.92,['What is Harvico?','How it works'])
  if (/\b(?:i own a startup|i own a company|i work at a startup)\b/.test(query)) return response([{type:'text',text:'Thanks for sharing. If you’re interested in working together, the Harvico team welcomes partnership conversations.'},{type:'contact-card'}],'visitor-founder',0.92,['Partnerships','Contact support'])
  if (intro?.type === 'state') return response([{ type: 'text', text: /poa|sawa/.test(intro.candidate) ? 'Poa! What would you like to know?' : 'Thanks for letting me know. I’m here to help—what would you like to know?' }], 'social-howareyou-answer', 0.9, ['What is Harvico?', 'Farming advice'])
  if (intro?.type === 'topic') { /* Continue to crop and topic matching below. */ }
  if (intro?.type === 'fullname-founder' || intro?.type === 'name') {
    const full = intro.type === 'fullname-founder'
    const suffix = ['joseph', 'elvis'].includes(intro.first) && !context.founderNameFactShown ? ` Fun fact: ${intro.first === 'joseph' ? 'Joseph' : 'Elvis'} is also the first name of one of Harvico’s co-founders.` : ''
    const variants=[`Nice to meet you, ${intro.name}! I’m Mavuno, Harvico’s AI assistant. What would you like to know?${suffix}`,`Great to meet you, ${intro.name}. Are you a farmer, a buyer, or just exploring?${suffix}`,`Karibu, ${intro.name}! 🌱 How can I help today?${suffix}`,`Welcome, ${intro.name}! Ask me about Harvico, support, or farming.${suffix}`]
    const text = full ? `Nice to meet you, ${intro.name}! I can’t verify anyone’s identity in chat, so I’ll help you like any other visitor. What can I do for you?` : intro.first === 'mavuno' ? 'Ha, great name! 🌽 Mine too. What would you like to know?' : /naitwa|jina langu|mimi ni/.test(query) ? `Karibu, ${intro.name}! 🌱 How can I help today?${suffix}` : variants[(context.introductionCount||0)%variants.length]
    return response([{ type: 'text', text }], full ? 'intro-fullname-founder' : 'intro-name', 1, ['I’m a farmer', 'I’m a buyer', 'Just exploring'])
  }
  if (/^(?:hi|hello|hey) (?:joseph|elvis)$/.test(rawQuery)) return response([{type:'text',text:'Hi! I’m Mavuno, Harvico’s AI assistant, not Joseph or Elvis. I can help, or share how to reach the founders.'}],'social-addressed-founder',0.95,['Meet the team','Contact founders'])
  if (/^(joseph|elvis)$/.test(rawQuery)) { const person = rawQuery[0].toUpperCase() + rawQuery.slice(1); return response([{ type: 'text', text: `Do you mean Harvico’s co-founder, or are you introducing yourself?` }], 'person-disambiguation', 0.8, [`Tell me about ${person}`, `I’m ${person}`]) }
  if (/^(hi|hello|hey) (joseph|elvis)$/.test(query)) return response([{ type: 'text', text: 'Hi! I’m Mavuno, Harvico’s AI assistant, not Joseph or Elvis. I can help, or share how to reach the founders.' }], 'social-addressed-founder', 0.95, ['Meet the team', 'Contact founders'])
  if (/^(are you|is this) (joseph|elvis)$/.test(query)) return response([{ type: 'text', text: 'No, I’m Mavuno, Harvico’s AI assistant. I can share information about the founders if you’d like.' }], 'who-made-mavuno', 0.95, ['Meet the team'])
  if (/\b(?:contact|call|email|reach|talk to|speak to)\s+(?:joseph|elvis)\b|\b(?:joseph|elvis)(?:s)?\s+(?:number|email|phone|linkedin)\b/.test(query)) {
    const founder = /elvis/.test(query) ? 'elvis' : 'joseph'
    return response([{ type: 'text', text: `Here’s how to reach ${founder === 'elvis' ? 'Elvis Gitonga' : 'Joseph Gakono'}.` }, { type: 'founder-cards', ids: [founder] }], 'contact-founders', 0.97, ['Meet the team'])
  }
  if (/\b(?:who|nani)\b.*\b(?:developed|develop|built|made|coded|created|designed|programmed)\b.*\b(?:app|application|website|site|platform|harvico|it|this)\b|\bwho\s+(?:developed|built|made|coded|created|designed|programmed)\s+(?:it|this)\b/.test(query)) {
    const intent = intents.find((item) => item.id === 'developer')
    return response([{ type: 'text', text: intent.text }, { type: 'founder-cards', ids: ['joseph'] }], 'developer', 0.97, ['Meet the team', 'Contact support'])
  }
  if (/\b(poison|poisoned|swallow(?:ed|ing)?|human poisoning)\b/i.test(query)) return response([{ type: 'text', text: 'If someone may have been poisoned, seek medical help immediately. Do not wait for a chatbot.' }], 'medical-urgent', 1)
  if (/\b(cow|cattle|calf|chicken|poultry|goat|sheep)\b/.test(query) && /\b(sick|ill|not eating|not eat|died|dying)\b/.test(query)) return response([{ type: 'text', text: `${livestock.referral} I can’t diagnose an animal.` }], 'livestock-urgent', 1)
  if (/founder|founders|who started/i.test(query) && /\b(download|app|install|android)\b/i.test(query)) return response([{ type: 'text', text: 'Harvico was founded by Joseph Gakono and Elvis Gitonga. Its Android app is marked “coming soon” here and the download button appears when the APK is available.' }, { type: 'founder-cards', ids: ['joseph', 'elvis'] }, ...(getAppAvailability() ? [{ type: 'links', items: [{ label: 'Download the app', href: facts.app.downloadUrl }] }] : [])], 'multi-founder-app', 0.98, ['How it works', 'Contact support'])
  if (/\b(contact form|message sent|privacy page|privacy policy|personal data)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'privacy-form').text }], 'privacy-form', 0.9, ['Open contact form', 'Contact support'])
  if (/\b(what is harvico|what do you do at harvico|explain the marketplace|tell me about harvico|harvico ni nini)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'what-is-harvico').text }], 'what-is-harvico', 0.96, ['How it works', 'I’m a farmer', 'I’m a buyer'])
  if (/\b(why did harvico start|tell me your story|mission|vision)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'mission').text }], 'mission', 0.9, ['What is Harvico?', 'Meet the team'])
  if (/\bhow (?:do i get|to get) start(?:ed)?\b/.test(query)) return response([{type:'text',text:intents.find((intent)=>intent.id==='how-it-works').text}],'how-it-works',0.92,['I’m a farmer','I’m a buyer'])
  if (/\bwho can use the app\b/.test(query)) return response([{ type: 'text', text: faqs[1][1] }], 'faq-1', 0.9, ['I’m a farmer', 'I’m a buyer'])
  if (/\b(partner with harvico|invest in harvico|collaborate)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'partnership').text }, { type: 'contact-card' }], 'partnership', 0.9, ['Contact the founders', 'Open contact form'])
  if (/\b(dry area|drought|ukame|arid|best crop|asal)\b/.test(query)) return response([{ type: 'text', text: practices.dryAreas.text }, { type: 'steps', items: practices.dryAreas.tips }, { type: 'text', text: expertLine }], 'dry-areas', 0.82, ['Which county are you in?', 'Which crop?', 'Long or short rains?'])
  if (/\b(linkedin|linked in)\b/.test(query)) {
    const elvisAsked = /\belvis\b/.test(query)
    const text = elvisAsked ? 'I don’t have a LinkedIn link for Elvis. You can contact him through the founder card.' : 'Here is Joseph Gakono’s LinkedIn profile.'
    return response([{ type: 'text', text }, { type: 'founder-cards', ids: [elvisAsked ? 'elvis' : 'joseph'] }], 'linkedin', 0.9, ['Meet the team', 'Contact founders'])
  }
  if (/\bwho is the boss\b/.test(query)) return response([{ type: 'text', text: 'In a farm everyone is the boss of something. At Harvico, that is Joseph and Elvis. Want their contacts?' }, { type: 'founder-cards', ids: ['joseph', 'elvis'] }], 'team', 0.9, ['Contact founders'])
  if (/\bdo you know joseph personally\b/.test(query)) return response([{ type: 'text', text: 'I only know what is published here. For anything personal, ask Joseph directly.' }, { type: 'founder-cards', ids: ['joseph'] }], 'joseph', 0.9, ['Meet the team'])
  if (/\b(ask about a crop|crop picker|diagnose a problem)\b/.test(query)) return response([{ type: 'text', text: 'Choose a crop to get started, or describe what you are seeing on the plant.' }], 'crop-picker', 0.9, ['Maize', 'Beans', 'Tomatoes', 'Irish potatoes', 'Kale', 'Cabbage', 'Onions', 'Bananas', 'Avocado', 'Mango', 'Cassava', 'Sorghum'])

  if (/\bi grow\b|\bnaweza sell produce\b/.test(query) && !getCrop(query)) return response([{ type: 'text', text: /\bnaweza\b/i.test(message) ? 'Karibu, mkulima! Niambie unalima nini na uko kaunti gani, nami nitakupa vidokezo vya jumla.' : intents.find((intent) => intent.id === 'farmers').text }], 'farmers', 0.9, ['Planting tips', 'Pests & diseases', 'Selling my produce'])
  if (/\b(?:how can farmers sell produce|naweza sell produce)\b/.test(query)) return response([{type:'text',text:intents.find((intent)=>intent.id==='farmers').text}],'farmers',0.92,['Selling my produce','Planting tips','Contact support'])
  if (/\b(farmers?|mkulima|grower)\b/.test(query) && !/\b(buyer|wholesaler)\b/.test(query)) return response([{ type: 'text', text: /\b(mkulima|naweza|kuuza|mazao)\b/i.test(message) ? 'Karibu, mkulima! Niambie unalima nini na uko kaunti gani, nami nitakupa vidokezo vya jumla.' : 'Karibu, mkulima! Tell me what you grow and where, and I’ll share practical tips.' }], 'farmers', 0.9, ['Planting tips', 'Pests & diseases', 'Fertiliser & soil', 'Storage and post-harvest', 'Selling my produce', 'Ask about a crop'])
  if (((/\b(i am|for|and for|what about|meet)\b/.test(query) && /\b(buyer|wholesaler)\b/.test(query)) || /\bbuy produce\b/.test(query)) && !/\b(prepare|market|grade|harvest)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'buyers').text }], 'buyers', 0.9, ['What is Harvico?', 'How do I get started?', 'Contact support'])
  if (/\b(application|app|download|install|android)\b/.test(query) && !/\b(plant|season|rain|who can use)\b/.test(query)) return response([{ type: 'text', text: getAppAvailability() ? 'The Harvico Android app is available to download from this site. After installing, create an account and follow the steps for your role.' : intents.find((intent) => intent.id === 'app').text }, ...(getAppAvailability() ? [{ type: 'links', items: [{ label: 'Download the app', href: facts.app.downloadUrl }] }] : [])], 'app', 0.88, ['How it works', 'Contact support'])
  if (/\b(dap|fertilizer|fertiliser|top dress|top dressing|mbolea)\b/.test(query)) return response([{ type: 'text', text: practices.fertiliser.text }, { type: 'steps', items: practices.fertiliser.tips }, { type: 'text', text: expertLine }], 'fertiliser', 0.82, ['Which crop?', 'Have you tested your soil?', 'Which county are you in?'])
  if (/\b(price|cost|fee|fees|pricing|charge|bei|gharama|how much)\b/.test(query)) {
    if (import.meta.env?.DEV && facts.commercial.fees.includes('TODO')) console.warn('Harvico pricing details are not filled in yet.')
    return response([{ type: 'text', text: intents.find((intent) => intent.id === 'pricing').text }, { type: 'handoff', ...handoff }], 'pricing', 0.9, ['Contact support'])
  }
  if (/\b(account|login|password|verification)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'account-support').text }, { type: 'contact-card' }], 'account-support', 0.9, ['Contact support'])
  if (/\b(email|phone number|contact|call|support)\b/.test(query) && !/\b(founder|joseph|elvis|built|developer)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'contact').text }, { type: 'contact-card' }], 'contact', 0.88, ['Open contact form'])
  if (/\b(and for buyers|what about buyers)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'buyers').text }], 'buyers', 0.85, ['What is Harvico?', 'How do I get started?', 'Contact support'])
  if (/\b(and for farmers|what about farmers)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'farmers').text }], 'farmers', 0.85, ['Planting tips', 'Pests & diseases', 'Selling my produce'])

  const symptomQuery = /nyanya.*(zinaoza|oza).*chini/i.test(message) ? 'tomatoes rotting at the bottom' : query
  const problems = findProblems(symptomQuery)
  if (problems.length) {
    const problem = problems[0]
    const ambiguous = problems.length > 1
    const tips = problem.ipm.slice(0, 4)
    const swahili = /nyanya.*(zinaoza|oza).*chini/i.test(message)
    const blocks = [{ type: 'text', text: swahili ? 'Inaweza kuwa uozo wa sehemu ya chini ya tunda (blossom-end rot), ambao mara nyingi huhusishwa na maji yasiyo sawa na usafirishaji wa kalsiamu ndani ya mmea. Si lazima uwe ugonjwa wa maambukizi; siwezi kuthibitisha kwa ujumbe pekee.' : `That may be ${problem.causes.toLowerCase()}${ambiguous ? ` or ${problems[1].causes.toLowerCase()}` : ''}. I can’t confirm a diagnosis from a message.` }, { type: 'steps', items: swahili ? ['Mwagilia maji kwa usawa kadri inavyowezekana.', 'Tumia matandazo kusaidia kuhifadhi unyevunyevu.', 'Epuka nitrojeni nyingi na kagua hali ya udongo.', 'Muulize afisa ugani athibitishe ikiwa dalili zinaendelea.'] : tips }, ...(query.includes('pesticide') || query.includes('spray') || query.includes('dawa') ? [{ type: 'text', text: pesticideSafety }] : []), { type: 'text', text: swahili ? 'Thibitisha na afisa ugani wa kilimo wa kaunti yako au agrovet wa eneo lako.' : problem.whenToGetHelp }]
    return response(blocks, `problem-${problem.id}`, 0.9, ['Which county are you in?', 'Which crop?', 'Can you describe the symptoms?'])
  }

  if (/\b(dap|fertilizer|fertiliser|top dress|top dressing|mbolea)\b/.test(query)) return response([{ type: 'text', text: practices.fertiliser.text }, { type: 'steps', items: practices.fertiliser.tips }, { type: 'text', text: expertLine }], 'fertiliser', 0.82, ['Which crop?', 'Have you tested your soil?', 'Which county are you in?'])
  if (/\b(soil test|test soil|soil health|acidic soil|ph|compost)\b/.test(query)) return response([{ type: 'text', text: practices.soil.text }, { type: 'steps', items: practices.soil.tips }, { type: 'text', text: expertLine }], 'soil', 0.82, ['Which county are you in?', 'Which crop?', 'Fertiliser advice'])
  if (/\b(when|season|rain|rains|onset|planting time)\b/.test(query) && /\b(rain|rains|onset|plant|planting|season)\b/.test(query) && !/\b(harvest|weed)\b/.test(query)) return response([{ type: 'text', text: practices.seasons.text }, { type: 'steps', items: practices.seasons.tips }, { type: 'text', text: expertLine }], 'seasons', 0.82, ['Which county are you in?', 'Which crop?', 'Long or short rains?'])
  if (/\b(store|storage|weevil|post.harvest|dry grain|dry maize|aflatoxin)\b/.test(query)) return response([{ type: 'text', text: practices.postharvest.text }, { type: 'steps', items: practices.postharvest.tips }, { type: 'text', text: expertLine }], 'postharvest', 0.82, ['Which crop?', 'Which county are you in?', 'How do I sell my produce?'])
  if (/\b(dry area|drought|ukame|arid|best crop|asal)\b/.test(query)) return response([{ type: 'text', text: practices.dryAreas.text }, { type: 'steps', items: practices.dryAreas.tips }, { type: 'text', text: expertLine }], 'dry-areas', 0.82, ['Which county are you in?', 'Which crop?', 'Long or short rains?'])
  if (/\b(irrigat|water|drip|mulch moisture|mulch)\w*\b/.test(query)) return response([{ type: 'text', text: practices.irrigation.text }, { type: 'steps', items: practices.irrigation.tips }, { type: 'text', text: expertLine }], 'irrigation', 0.82, ['Which crop?', 'Which county are you in?', 'Long or short rains?'])
  if (/\b(seed|certified|germinat|planting material)\w*\b/.test(query) && !/\b(seedling)\w*\b/.test(query)) return response([{ type: 'text', text: 'Choose certified seed or clean planting material from a licensed, reputable source, and check that the variety suits your altitude and rainfall. KEPHIS provides seed and plant health standards.' }, { type: 'text', text: expertLine }], 'seed', 0.82, ['Which crop?', 'Which county are you in?', 'Long or short rains?'])
  if (/\b(how do i sell|how can i sell|selling|sell my|market my|prepare produce for market|prepare vegetables for|grade my produce|how should i grade|wholesaler)\b/.test(query) && /\b(tomatoes?|maize|beans|farmer|produce|vegetable|crop|market|wholesale)s?\b/.test(query)) return response([{ type: 'text', text: practices.marketing.text }, { type: 'steps', items: practices.marketing.tips }, { type: 'text', text: `${practices.marketing.harvico} ${expertLine}` }], 'selling', 0.86, ['How should I store produce?', 'Which county are you in?', 'Contact support'])

  const crop = getCrop(query) || (context.crop ? cropsByName[normalize(context.crop)]?.id || context.crop : null)
  if (crop && (query === normalize(crop) || /(plant|spacing|fertili|soil|harvest|store|storage|grow|crop|maize|beans|tomato|potato|weed|water|seed|seedling|care)/.test(query))) {
    const entry = cropsByName[crop]
    const aspect = query.includes('spacing') ? entry.spacing : query.includes('fertili') ? entry.fertiliser : query.includes('soil') ? entry.soil : query.includes('harvest') || query.includes('stor') ? entry.postHarvest : entry.summary
    const usesSwahili = entry.names.some((name) => name !== entry.id && message.toLowerCase().includes(name))
    const blocks = [{ type: 'text', text: `${entry.id[0].toUpperCase()}${entry.id.slice(1)}: ${usesSwahili ? entry.sw.summary : aspect}` }, { type: 'steps', items: usesSwahili ? ['Chagua aina inayofaa eneo lako.', 'Kagua dalili za wadudu na magonjwa mara kwa mara.', 'Muulize afisa ugani kuhusu hali ya udongo na msimu.'] : [entry.varietyAdvice, entry.waterAndCare, entry.marketTips] }, { type: 'text', text: usesSwahili ? 'Thibitisha na afisa ugani wa kilimo wa kaunti yako au agrovet wa eneo lako.' : expertLine }]
    return response(blocks, `crop-${entry.id}`, 0.9, ['Which county are you in?', 'Long or short rains?', 'Ask about pests'])
  }

  if (/\b(sell|market|buyer|price|produce|harvest)\b/.test(query) && /(tomato|maize|beans|farmer|sell|market|produce)/.test(query)) return response([{ type: 'text', text: `${practiceAnswer('marketing', { crop }).text}` }, { type: 'steps', items: practiceAnswer('marketing').tips }, { type: 'text', text: `${practiceAnswer('marketing').extra} ${expertLine}` }], 'selling', 0.86, ['How should I store produce?', 'Which county are you in?', 'Contact support'])
  if (/\b(when|season|planting time|rains|plant maize)\b/.test(query)) return response([{ type: 'text', text: practices.seasons.text }, { type: 'steps', items: practices.seasons.tips }, { type: 'text', text: expertLine }], 'seasons', 0.82, ['Which county are you in?', 'Which crop?', 'Long or short rains?'])
  if (/\b(soil test|soil health|acidic soil|pH|compost)\b/.test(query)) return response([{ type: 'text', text: practices.soil.text }, { type: 'steps', items: practices.soil.tips }, { type: 'text', text: expertLine }], 'soil', 0.82, ['Which county are you in?', 'Which crop?', 'Fertiliser advice'])
  if (/\b(dap|fertilizer|fertiliser|top dress|top dressing|mbolea)\b/.test(query)) return response([{ type: 'text', text: practices.fertiliser.text }, { type: 'steps', items: practices.fertiliser.tips }, { type: 'text', text: expertLine }], 'fertiliser', 0.82, ['Which crop?', 'Have you tested your soil?', 'Which county are you in?'])
  if (/\b(store|storage|weevil|post.harvest|dry grain|dry maize)\b/.test(query)) return response([{ type: 'text', text: practices.postharvest.text }, { type: 'steps', items: practices.postharvest.tips }, { type: 'text', text: expertLine }], 'postharvest', 0.82, ['Which crop?', 'Which county are you in?', 'How do I sell my produce?'])
  if (/\b(dry area|drought|ukame|arid)\b/.test(query)) return response([{ type: 'text', text: practices.dryAreas.text }, { type: 'steps', items: practices.dryAreas.tips }, { type: 'text', text: expertLine }], 'dry-areas', 0.82, ['Which county are you in?', 'Which crop?', 'Long or short rains?'])
  if (/\b(weather|forecast)\b/.test(query)) return response([{ type: 'text', text: 'I don’t have live weather data. For forecasts, check the Kenya Meteorological Department and local radio. I can help think through general practices for dry or wet conditions.' }], 'weather', 0.8, ['Drought-tolerant crops', 'Planting seasons'])
  if (/\b(which county|your county|what county)\b/.test(query)) return response([{ type: 'text', text: 'Which county or nearby town are you farming in? Advice can vary by altitude and local rainfall.' }], 'ask-county', 0.8, ['Long or short rains?', 'Which crop?'])
  if (/\b(long or short rains|which season)\b/.test(query)) return response([{ type: 'text', text: 'Are you planning for the long rains or short rains? The timing varies by county, so use your local forecast and extension guidance.' }], 'ask-season', 0.8, ['Which county are you in?', 'Which crop?'])
  if (/\b(and for buyers|what about buyers)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'buyers').text }], 'buyers', 0.85, ['What is Harvico?', 'How do I get started?', 'Contact support'])
  if (/\b(and for farmers|what about farmers)\b/.test(query)) return response([{ type: 'text', text: intents.find((intent) => intent.id === 'farmers').text }], 'farmers', 0.85, ['Planting tips', 'Pests & diseases', 'Selling my produce'])
  if (/\b(pesticide|spray|aphid|dawa)\b/.test(query)) return response([{ type: 'text', text: 'Start with integrated pest management: scout, use resistant or certified varieties, rotate crops, keep the field clean and consider biological options. If chemical control is necessary, ask a local expert to help select a suitable product.' }, { type: 'text', text: pesticideSafety }, { type: 'text', text: expertLine }], 'pesticide-safety', 0.8, ['Which crop?', 'Which county are you in?', 'Describe the pest'])
  if (/\b(pests?|diseases?|magonjwa|wadudu)\b/.test(query)) return response([{ type: 'text', text: 'Tell me the crop and describe the symptoms you see. I can suggest likely causes and general integrated management steps, but an extension officer should confirm the diagnosis.' }], 'diagnose', 0.8, ['Maize', 'Beans', 'Tomatoes', 'Irish potatoes', 'Kale', 'Cabbage', 'Onions', 'Bananas', 'Avocado', 'Mango', 'Cassava', 'Sorghum'])
  if (/\b(100k|guarantee|income|yield|profit)\b/.test(query)) return response([{ type: 'text', text: 'I can’t promise a price, yield or income. Results depend on crop, season, grade, distance and market supply. Harvico is built to help farmers connect with buyers.' }], 'no-guarantees', 0.9, ['How do I prepare produce for market?', 'Contact support'])

  if (/\b(in kenya|where is harvico available|where are you based)\b/.test(query)) return response([{ type: 'text', text: 'Harvico is being built for Kenya, with local farmers, buyers and wholesalers at the heart of the experience.' }], 'availability', 0.85, ['How it works', 'I’m a farmer', 'I’m a buyer'])
  if (/\b(legal advice|financial advice|medical advice|diagnose me|what medicine)\b/.test(query)) return response([{ type: 'text', text: 'I can’t provide medical, legal or personal financial advice. For urgent health concerns, contact a qualified medical professional. I can help with Harvico or general farming information.' }], 'out-of-scope-advice', 1)

  const matchingFaq = faqs.find(([question]) => normalize(question) === query || query.includes(normalize(question)))
  if (matchingFaq) return response([{ type: 'text', text: matchingFaq[1] }, { type: 'links', items: [{ label: 'Help and FAQs', href: '/help' }] }], `faq-${faqs.indexOf(matchingFaq)}`, 0.9, ['Contact support', 'How it works'])

  const modelScores=new Map((currentAnalysis?.candidates||[]).map((candidate)=>[candidate.id,candidate.score]))
  const scored = intents.map((intent) => ({ intent, domain:intentDomain(intent.id), score: Math.max(scoreIntent(query, intent, context),modelScores.get(intent.id)||0) })).sort((a, b) => b.score - a.score)
  const [best, second] = scored
  if (best && best.score >= 0.45) {
    const sw = /\b(habari|asante|karibu|mkulima|mimi|naweza|nini|kuuza|maz ao|tafadhali|sijui)\b/i.test(message)
    const intent = best.intent
    const localized = sw ? intent.sw?.text : intent.text
    const blocks = [{ type: 'text', text: localized || (sw ? `Samahani, nitajibu kwa Kiingereza kwa sasa. ${intent.text}` : intent.text) }]
    if (intent.steps) blocks.push({ type: 'steps', items: intent.steps })
    if (intent.contact) blocks.push({ type: 'contact-card' })
    if (intent.founderCards) blocks.push({ type: 'founder-cards', ids: ['joseph', 'elvis'] })
    else if (intent.founder) blocks.push({ type: 'founder-cards', ids: [intent.founder] })
    if (intent.links) blocks.push({ type: 'links', items: intent.links })
    if (intent.handoff) blocks.push(handoff)
    if (second && best.score - second.score < 0.12 && best.domain === second.domain) {
      if (['farmers','buyers'].includes(best.intent.id) && !/\b(sell|selling|buy|buying|purchase|order|list|price|prices|cost)\b/.test(query)) return response([{type:'text',text:'Would you like to know about Harvico, farming advice, or something else?'}],'clarify-topic',best.score,['What is Harvico?','Farming advice','Contact support'])
      return response([{type:'text',text:`Are you asking about ${best.intent.id.replace(/-/g,' ')} or ${second.intent.id.replace(/-/g,' ')}?`}],'clarify',best.score,[best.intent.id,second.intent.id])
    }
    return response(blocks, intent.id, best.score, intent.follow || ['How it works', 'Contact support'])
  }
  const nearest=(currentAnalysis?.candidates||[]).slice(0,3)
  const suggestions=nearest.map((candidate)=>generatedUtterances.find((entry)=>entry.id===candidate.id)?.examples[0]).filter(Boolean).map((phrase)=>`Did you mean: “${phrase}?”`)
  if(!suggestions.length)suggestions.push('What is Harvico?','Farming advice','Contact support')
  const gibberish=query.length<3||/^(?:asdf|qwer|zxcv|h[ae]{1,2})$/.test(query)
  const miss = context.fallbacks >= 1 ? [handoff] : []
  return response([{ type: 'text', text: context.fallbacks >= 1 ? 'I’m still not sure about that. A person at Harvico can help.' : gibberish?'Could you rephrase that as a question? I can help with Harvico, the app, support or farming.':currentAnalysis?.qtype==='statement'?'Got it. Is there something you’d like to know about that?':'I’m not fully sure about that one. Did you mean one of these?' }, ...miss], 'fallback', 0, suggestions)
}

export function understand(message, context={}) {
  if(/^(?:hi|hello|hey)\s+(?:joseph|elvis)[.!?]*$/i.test(message.trim()))return understandCore(message,context)
  const normalized=normalize(message)
  const language=detectLanguage(message,context.language||'en')
  currentAnalysis=analyze(normalized,{...context,language})
  const social=detectSocial(normalized)
  const topical=normalized
    .replace(/\b(?:how are you|how are you doing|how r u|how is it going|you good|u good|you poa|uko poa|u poa|uko aje|mambo vipi|habari yako|unaendeleaje)\b/g,' ')
    .replace(/\b(?:can you tell me|could you tell me|i want to know|can you explain|thanks|thank you|asante|shukran|hi|hello|hey|habari|sasa|niaje|now|please|kindly|mavuno|um|pls|by the way|btw|you are|youre|helpful|smart|awesome|amazing|great|the best|useless|stupid|dumb|idiot)\b/g,' ')
    .replace(/\s+/g,' ').trim()
  const hasTopic=topical.split(' ').filter((word)=>word.length>2).length>=2 && !['how are you','how is it going','mambo vipi'].includes(topical)
  if(['whoareyou','whatcanyoudo','smalltalk_misc'].includes(social))return understandCore(message,{...context,language})
  if(social && hasTopic && !['goodbye','deny','affirm','insult','laugh'].includes(social)) {
    const answer=understandCore(topical,{...context,language})
    answer.blocks.unshift({type:'text',text:socialReply(social,context.socialTurns||0,language)})
    return answer
  }
  if(social && !hasTopic) {
    const follow=context.follow?.length?context.follow.slice(0,3):['What is Harvico?','I’m a farmer','I’m a buyer']
    const legacyId={greeting:'greeting',thanks:'thanks',goodbye:'goodbye'}[social]||`social:${social}`
    return response([{type:'text',text:socialReply(social,context.socialTurns||0,language)}],legacyId,0.98,follow)
  }
  const parts=message.split(/;|\?\s*(?=[A-Za-z])/).flatMap((part)=>part.split(/\s+(?:and|also|plus|then)\s+(?=(?:who|what|where|when|why|how|can|could|do|does|is|are|tell me|show me)\b)/i)).map((part)=>part.trim()).filter(Boolean).slice(0,3)
  if(parts.length>1){
    const answers=[];let localContext={...context}
    for(const part of parts){const answer=understandCore(part,localContext);answers.push(answer);if(answer.intentId==='app')localContext.lastEntity='application';else if(answer.intentId==='what-is-harvico')localContext.lastEntity='harvico';const person=extractEntities(part).find((entity)=>entity.type==='PERSON');if(person)localContext.lastPerson=person.value.includes('elvis')?'elvis':'joseph';localContext.lastIntent=answer.intentId}
    const blocks=answers.flatMap((answer)=>answer.blocks).slice(0,12)
    return response(blocks,'multi-intent',Math.min(...answers.map((answer)=>answer.confidence)),answers.flatMap((answer)=>answer.suggestions).slice(0,3))
  }
  return understandCore(message,{...context,language})
}
