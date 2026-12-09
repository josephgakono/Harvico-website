import { typoMap } from './nlu/typos.js'
import { entityLexicon } from './nlu/lexicon.js'

const contractions = { "i'm":'i am',"you're":'you are',"we're":'we are',"they're":'they are',"don't":'do not',"doesn't":'does not',"didn't":'did not',"can't":'cannot',"couldn't":'could not',"won't":'will not',"it's":'it is',"what's":'what is',"who's":'who is',"where's":'where is',"when's":'when is',"how's":'how is',"i've":'i have',"i'll":'i will',"i'd":'i would',"we've":'we have',"isn't":'is not',"aren't":'are not' }
const multiwordTypoEntries = Object.entries(typoMap).filter(([key]) => key.includes(' ')).sort((a,b) => b[0].length-a[0].length)
const vocabulary = [...new Set(Object.values(entityLexicon).flat())]
const normalizedCache = new Map()
const protectedWords=new Set('develop developed develops developing found founded founded start started established launched built build make made created create designed design coded code programmed wrote grows grow growing plant planting planted harvest harvested store storage spacing selling sell sells buys buy order ordered contact contacts called call pay paid payment deliver delivery produce producer'.split(' '))

function squeeze(word) {
  const reduced = word.replace(/(.)\1{2,}/g, '$1$1')
  if (/^(he|ha|ho|lo|ya|thank|pleas|h[ae]y)/.test(reduced)) return reduced.replace(/(.)\1$/,'$1')
  return reduced
}

function nearKnownWord(token) {
  if (token.length < 5) return token
  if(protectedWords.has(token))return token
  if (vocabulary.some((entry) => entry === token)) return token
  const candidates = vocabulary.filter((entry) => !entry.includes(' ') && Math.abs(entry.length-token.length) <= 1)
  for (const candidate of candidates) {
    if (editDistance(token, candidate) === 1) return candidate
    if(token.length===candidate.length&&editDistance(token,candidate)===2){
      for(let index=0;index<token.length-1;index++)if(token[index]===candidate[index+1]&&token[index+1]===candidate[index]&&token.slice(index+2)===candidate.slice(index+2)&&token.slice(0,index)===candidate.slice(0,index))return candidate
    }
  }
  return token
}

export function normalize(value = '') {
  if (normalizedCache.has(value)) return normalizedCache.get(value)
  let text = String(value).toLowerCase().replace(/[’]/g,"'").replace(/'s\b/g,'s')
  for (const [from,to] of Object.entries(contractions)) text = text.replace(new RegExp(`\\b${from.replace("'", "['’]")}\\b`, 'g'),to)
  text = text.replace(/\bwanna\b/g,'want to').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  for (const [from,to] of multiwordTypoEntries) text = text.replace(new RegExp(`\\b${from.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}\\b`,'gi'),to)
  const result = text.replace(/[^\p{L}\p{N}\s'-]/gu,' ').replace(/[’']/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean).map((word) => {
    const squeezed = squeeze(word)
    return typoMap[squeezed] || nearKnownWord(squeezed)
  }).join(' ')
  normalizedCache.set(value,result)
  if (normalizedCache.size > 500) normalizedCache.delete(normalizedCache.keys().next().value)
  return result
}

export function editDistance(left, right) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = row[0]; row[0] = i
    for (let j = 1; j <= right.length; j += 1) {
      const above = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1))
      diagonal = above
    }
  }
  return row[right.length]
}

export function tokenSimilarity(left, right) {
  const a = new Set(normalize(left).split(' ').filter(Boolean)), b = new Set(normalize(right).split(' ').filter(Boolean))
  const intersection = [...a].filter((word) => b.has(word)).length
  return intersection / Math.max(1, a.size + b.size - intersection)
}

export function trigramDice(left, right) {
  const grams = (value) => new Set((`  ${normalize(value)}  `).split('').slice(0,-2).map((_,i) => (`  ${normalize(value)}  `).slice(i,i+3)))
  const a=grams(left),b=grams(right), hit=[...a].filter((gram)=>b.has(gram)).length
  return (2*hit)/Math.max(1,a.size+b.size)
}

export function extractEntities(text) {
  const normalized = ` ${normalize(text)} `
  const result=[]
  for (const [type, entries] of Object.entries(entityLexicon)) for (const value of entries) {
    const term=normalize(value)
    if (term && normalized.includes(` ${term} `) && !result.some((entity)=>entity.type===type && entity.value.length>=term.length)) result.push({type,value:term})
  }
  return result.sort((a,b)=>b.value.length-a.value.length)
}
