import { nluIntents } from './intents.js'
import { extractEntities } from '../nlp.js'
import { detectQuestionType, detectLemmas, matchFrame } from './frames.js'
import { normalize, editDistance } from '../nlp.js'
import { generatedUtterances } from './generated-utterances.js'
import { typoMap } from './typos.js'

const stopWords=new Set('a an the is are am i you me my do does did how what who can could to for it in of with and about please tell this that there'.split(' '))
const generatedById=new Map(generatedUtterances.map((item)=>[item.id,item.examples]))
const documents=nluIntents.map((intent)=>{const utterances=[...new Set([...intent.utterances,...(generatedById.get(intent.id)||[])])];return {intent,utterances,tokens:new Set(`${intent.keywords.join(' ')} ${utterances.join(' ')}`.split(/\s+/).filter((word)=>word&&!stopWords.has(word)))}})
const normalizeCorpus=(value)=>String(value).toLowerCase().replace(/[’]/g,"'").replace(/\b(who's|what's|where's|when's|how's|i'm|don't|can't)\b/g,(word)=>({"who's":'who is',"what's":'what is',"where's":'where is',"when's":'when is',"how's":'how is',"i'm":'i am',"don't":'do not',"can't":'cannot'})[word]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^\p{L}\p{N}\s-]/gu,' ').replace(/\s+/g,' ').trim().split(' ').map((word)=>typoMap[word]||word).join(' ')
const makeTrigrams=(value)=>new Set((`  ${value}  `).split('').slice(0,-2).map((_,index)=>(`  ${value}  `).slice(index,index+3)))
for(const doc of documents)doc.phrases=doc.utterances.map((phrase)=>{const normalized=normalizeCorpus(phrase);return {normalized,tokens:new Set(normalized.split(' ')),grams:makeTrigrams(normalized)}})
const docFrequency=new Map()
for(const doc of documents)for(const token of doc.tokens)docFrequency.set(token,(docFrequency.get(token)||0)+1)
const idf=(token)=>Math.log(1+(documents.length-(docFrequency.get(token)||0)+0.5)/((docFrequency.get(token)||0)+0.5))
const exactPhraseIndex=new Map()
for(const doc of documents)for(const phrase of doc.phrases)exactPhraseIndex.set(phrase.normalized,doc.intent.id)

export function analyze(text, context={}) {
  const normalized=normalize(text)
  const coreText=normalized.replace(/^(?:(?:please|pls|kindly|hey|hi|hello|mavuno|excuse me|quick question|can you tell me|could you tell me|i want to know|can you explain)\s+)+/,'')
  const qtype=detectQuestionType(coreText), lemmas=detectLemmas(coreText), entities=extractEntities(coreText)
  const frame=matchFrame(qtype,lemmas,entities)
  const exactIntent=exactPhraseIndex.get(normalizeCorpus(normalized))
  const queryTokens=normalized.split(' ').filter((word)=>word&&!stopWords.has(word))
  const genericOnly=queryTokens.length>0&&queryTokens.every((word)=>['app','application','harvico','site','website','platform'].includes(word))
  const candidates=documents.map(({intent,tokens})=>{
    let bm25=0
    for(const token of queryTokens)if(tokens.has(token))bm25+=idf(token)*2.2/(1.2+1)
    const keywordScore=Math.min(1,bm25/Math.max(1.8,queryTokens.length*1.35))
    const frameHit=frame?.intent===intent.id
    const exact=exactIntent===intent.id
    let score=exact?1:frameHit?0.75:keywordScore*0.58
    if(genericOnly)score=Math.min(score,0.4)
    if(intent.not?.some((word)=>normalized.includes(normalize(word))))score=Math.min(score,0.2)
    if(context.follow?.includes(intent.id))score+=0.04
    if(intent.id===context.lastIntent)score+=0.025
    if(intent.tier==='safety'&&/password|pin|card number/.test(normalized))score=Math.max(score,1)
    return {id:intent.id,domain:intent.domain,score:Math.min(1,score),frame:frameHit,phrase:exact?1:0,keyword:keywordScore,source:intent,phraseData:documents.find((doc)=>doc.intent.id===intent.id)?.phrases||[]}
  }).sort((a,b)=>b.score-a.score)
  if(!exactIntent){
    const queryGrams=makeTrigrams(normalized),querySet=new Set(queryTokens)
    for(const candidate of candidates.slice(0,12)){
      for(const phrase of candidate.phraseData){
        let sharedTokens=0,sharedGrams=0
        for(const token of phrase.tokens)if(querySet.has(token))sharedTokens++
        for(const gram of phrase.grams)if(queryGrams.has(gram))sharedGrams++
        const overlap=sharedTokens/Math.max(1,querySet.size+phrase.tokens.size-sharedTokens)
        const tri=(2*sharedGrams)/Math.max(1,queryGrams.size+phrase.grams.size)
        const edit=normalized.length>=5&&editDistance(normalized,phrase.normalized)<=2?0.9:0
        candidate.phrase=Math.max(candidate.phrase,0.42*overlap+0.38*tri,edit)
      }
      candidate.score=Math.max(candidate.score,candidate.phrase*0.68)
    }
    candidates.sort((a,b)=>b.score-a.score)
  }
  for(const candidate of candidates){delete candidate.source;delete candidate.phraseData}
  return {normalized,qtype,lemmas,entities,frame,candidates:candidates.slice(0,5),decision:candidates[0]?.score>=0.62&&candidates[0].score-(candidates[1]?.score||0)>=0.12?'answer':candidates[0]?.score>=0.45?'review':'fallback'}
}
