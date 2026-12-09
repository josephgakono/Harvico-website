// One plain object per route. Answers point into the verified fact/agriculture engine;
// this corpus never owns or invents Harvico facts.
import { intents as knowledgeIntents } from '../knowledge.js'
import { cropsByName } from '../agri/crops.js'

const prefixes = ['', 'please ', 'can you tell me ', 'i want to know ', 'hey mavuno ', 'quick question: ', 'could you explain ', 'kindly ', 'just curious ', 'one more question: ']
const suffixes = ['', '?', ' please', ' thanks', ' for me']
const expand = (seeds) => {
  const result=[]
  for(const seed of seeds)for(const phrase of [seed,`${prefixes[1]}${seed}`,`${prefixes[4]}${seed}`,`${prefixes[2]}${seed}`,`${seed} please`])if(!result.includes(phrase))result.push(phrase)
  for(const prefix of prefixes.slice(5))for(const seed of seeds)for(const suffix of suffixes)if(result.length<20){const phrase=`${prefix}${seed}${suffix}`;if(!result.includes(phrase))result.push(phrase)}
  for(const seed of seeds)for(const suffix of [' today',' in simple terms',' for me',' thanks',' kindly'])if(result.length<20&&!result.includes(`${seed}${suffix}`))result.push(`${seed}${suffix}`)
  return result
}

const base = knowledgeIntents.map((intent) => {
  const seedUtterances = intent.id==='greeting' ? intent.patterns.filter((phrase)=>phrase!=='mambo vipi') : intent.patterns
  const utterances = expand(seedUtterances)
  return { id: intent.id, domain: intent.id.match(/farmer|buyer|crop|problem|season|soil|pest|fertil|selling|seed|irrigation|dry|postharvest/) ? 'agri' : 'company', frames: [], seedUtterances, utterances, examples: utterances, keywords: intent.keywords, not: [], answer: { routeId: intent.id } }
})

const cropSeeds = [...new Map(Object.values(cropsByName).map((crop)=>[crop.id,crop])).values()].flatMap((crop) => {
  const label = crop.id.toLowerCase()
  const cropName = label.replace(/\b\w/g, (letter) => letter.toUpperCase())
  const types = [
    ['guide',`how do i grow ${label}`,`${label} growing advice`,`tips for ${label}`,`tell me about ${label}`],
    ['planting',`when should i plant ${label}`,`how to plant ${label}`,`${label} planting time`,`best season for ${label}`],
    ['spacing',`${label} spacing`,`how far apart to plant ${label}`,`spacing for ${label}`,`distance between ${label} plants`],
    ['pests',`pests of ${label}`,`diseases affecting ${label}`,`${label} leaves have pests`,`how to protect ${label}`],
    ['storage',`how to store ${label}`,`storing ${label} after harvest`,`how to harvest ${label}`,`post harvest care for ${label}`],
  ]
  return types.map(([aspect,...utterances]) => {
    const id=`agri-${crop.id.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${aspect}`
    const expanded=expand(utterances)
    return { id, domain:'agri', frames:[], seedUtterances:utterances, utterances:expanded, examples:expanded, keywords:[crop.id.toLowerCase(),aspect,'farming'], not:[], answer:{routeId:`crop-${crop.id}`,aspect,crop:crop.id}, label:`${cropName} ${aspect}` }
  })
})

const curated = [
  { id:'developer',domain:'people',tier:'identity',frames:[['who','BUILD','APP|WEBSITE|ORG|BOT']],utterances:['who developed the app','who developed it','who built this website','who made harvico','who coded this','who is the developer','who is behind the app','who created this platform','who designed the site','who programmed you','whos the dev','developer contacts','contact the developer','i want to talk to the developer','how can i reach whoever built this','who did the tech','who is the software engineer','which developer made this','nani alitengeneza app','mtengenezaji wa app ni nani'],keywords:['developer','built','coded','programmed','app'],not:['download','install','apk','price'],answer:{routeId:'developer'} },
  { id:'social-howareyou',domain:'social',tier:'social',frames:[],utterances:['how are you','hi how are you mavuno','hey mavuno how r u','habari mavuno u poa','how are you doing','how is it going','you good','are you okay','how has your day been','uko poa','mambo vipi','habari yako','unaendeleaje','how have you been','how are things','you doing well','hope you are well','how is your morning','uko aje','u poa'],keywords:['how','you','poa'],not:[],answer:{routeId:'social-howareyou'} },
]

const merged=[...base.filter((intent)=>!curated.some((item)=>item.id===intent.id)),...curated.map((intent)=>({...intent,examples:intent.utterances,seedUtterances:intent.utterances}))]
export const nluIntents=[...merged,...cropSeeds]
