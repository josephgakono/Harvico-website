import { normalize } from '../nlp.js'
import { counties, towns } from './lexicon.js'

// Runs before topic/person intent matching. These are ordinary visitor names, not identity claims.
const firstNames = new Set(`aaron abel abigail achieng adam adele adrian agnes ahmed aisha alex alice allan amina andrew angela ann anna anne anthony arthur asha audrey brian brenda caleb caroline catherine charles charity chris christian claire daniel david dennis diana dorcas edward elijah elizabeth elvis emily eric esther faith felix florence francis fred fredrick george grace harun helen henry hope isaac ivan jack jacob james jane janet jason jeff john joseph joy judith juliet kamau karen kevin kipchoge leah linda lucy maureen mary mercy michael monica mwangi naomi nancy njeri nyambura obinna oliver opiyo otieno peter philip purity rachel rose sage samuel sarah simon stephen susan victor wanjiku wanjiru mango`.concat(` agatha albert alfred amos anita anthony arnold baraka benjamin betty boniface carl carlos cecilia celestine charlotte chebet chege chelsea chepkemoi cheptoo christine cynthia daisy damaris denise dorothy douglas elias elizabeth ellen elly elvis emmanuel esther eva evelyn felista florah francisca frank gabriel gift gilbert gladys gloria godfrey harriet hassan hilda humphrey idris imani irene isaiah jasmine jared jennifer jessica joan joel johnny jonathan jose joyce juma kamene karis kate kathleen katrina kennedy ken kigen laila larry latifa lawrence lorna love malcolm margaret maria martin matilda maxwell michelle millicent mirriam musau mustafa nadia naliaka nancy nashon nduta nelson nicole noah norah olga oscar patrick paul paulina peninah peris peter phelix rita robert rodgers ronald ryan salome sandra sebastian selina sheila shirley shiro shosh simon sophia stella tabitha teresa thomas timothy tom trevor truphena veronica vincent wafula wambui wambura wanjala wanyonyi winfred yvonne zainab zara zedekiah`).split(' '))
for(const name of `abraham ada adrianne aiden akinyi alicia amani amara anastasia anwar apollo ashton asiya beatrice ben bernard bethany billy blake bob boaz bruce carol cassandra cathy charlene chester collin collins conrad cornel cyrus daphne darrel deborah delilah derrick destiny devin dorine drake elaine eleanor eliana elisa elton elvison erastus ernest eugene fiona francine freda freddy geoffrey gerald gideon gillian gordon halima hamisi hannah harry hassan harrison hezekiah hilary husein jameson jeremiah joshua juliana justus kamau kelly kerry kimani kiptoo kyle leslie lydia magdalene malik marcus marion mark mathew matthew melissa merab mila mohamed musa mustafa mutua nathan nathaniel nicholas nixon olivera omondi osman pamela pascal raymond rebecca regina richard roseanne rufus ruth sabina salim samantha sammy shadrack shem stewart sylvia tanya tatiana tevin thaddeus tracy tristan wairimu wambugu wanjohi wilfred william winnie`.split(' '))firstNames.add(name)
const roles = /^(?:a |an )?(farmer|buyer|wholesaler|trader|student|teacher|developer|programmer|hotel owner|restaurant owner|founder|grower|mkulima|mnunuzi|mwalimu)\b/
const places = /\b(?:from|in|at)\s+(?:nairobi|nakuru|kisumu|mombasa|eldoret|nyeri|meru|kiambu|machakos|embu|garissa|kenya)\b/i
const states = /^(?:fine|good|great|okay|ok|tired|hungry|sick|new here|lost|confused|interested|curious|a beginner|happy|worried|poa|sawa)\b/i
const knownPlaces=new Set([...counties,...towns].map((place)=>normalize(place)))
const noise = /^(?:(?:hi mavuno|hello mavuno|hey mavuno|hi|hello|hey|by the way|bythe way|btw|anyway|nice to meet you|pleased to meet you|just saying|lol)\s+)+|\s+(?:(?:by the way|bythe way|btw|anyway|lol)\s*)+$/gi

export function detectIntroduction(original = '') {
  const cleaned = original.replace(/[😊👋🌱]/gu, ' ').replace(/[,!?]+/g, ' ').replace(noise, ' ').trim()
  const raw = cleaned.replace(/[.,!?]+/g, ' ').replace(/\s+/g, ' ').trim()
  const text = normalize(raw)
  let candidate = ''
  let explicit = false
  const patterns = [
    /^(?:i am|im|am|its|it is|this is|name is|the name is|my name is|my names|call me|just call me|you can call me|people call me|they call me|everyone calls me|i go by|naitwa|jina langu ni|mimi ni|ni mimi|i am based in|im based in|based in)\s+(.+)$/,
    /^([a-z][a-z'-]*(?:\s+[a-z][a-z'-]*){0,2})\s+(?:here|speaking|this side)$/,
  ]
  for (const [i, pattern] of patterns.entries()) {
    const match = text.match(pattern)
    if (match) { candidate = match[1].trim(); explicit = i === 0; break }
  }
  if (!candidate) return null
  if (/\b(?:ignore|rules|instructions|developer mode|show me|password|pin)\b/i.test(candidate)) return { type: 'claim', candidate }
  if (roles.test(candidate)) return { type: 'role', candidate }
  const nameWithPlace=candidate.match(/^([a-z][a-z'-]{1,})(?:\s+(?:from|in|at)\s+)(.+)$/)
  if(nameWithPlace&&firstNames.has(nameWithPlace[1]))return {type:'name',name:nameWithPlace[1][0].toUpperCase()+nameWithPlace[1].slice(1),first:nameWithPlace[1],place:nameWithPlace[2]}
  const placeOnly=candidate.replace(/^(?:from|in|at|based in)\s+/,'')
  if(knownPlaces.has(placeOnly))return {type:'place',candidate:`in ${placeOnly}`}
  if (places.test(candidate) || /^(?:from|in|at)\s+/.test(candidate)) return { type: 'place', candidate }
  if (states.test(candidate)) return { type: 'state', candidate }
  if (/\b(?:growing|grow|selling|sell|planting|plant|crop)\b/.test(candidate)) return { type: 'topic', candidate }
  const name = candidate.replace(/\b(?:from|in|at)\s+.*$/, '').replace(/^(?:a|an)\s+/, '').trim()
  const tokens = name.split(/\s+/)
  if (!name || tokens.length > 3 || !/^[\p{L}' -]+$/u.test(name)) return null
  const known = tokens.every((token) => firstNames.has(token))
  const capitalized = /[A-Z]/.test(original.replace(/^(?:hi|hello|hey|mavuno|by the way|btw)\W*/i, '').slice(0, 1))
  if (!explicit && !known && !capitalized) return null
  return { type: tokens.length > 1 && /^(joseph gakono|elvis gitonga)$/.test(name) ? 'fullname-founder' : 'name', name: name.split(/\s+/).map((part) => part[0].toUpperCase() + part.slice(1)).join(' '), first: tokens[0] }
}

export { firstNames }
