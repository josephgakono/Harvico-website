import { readFile } from 'node:fs/promises'
import { understand } from '../src/chatbot/engine.js'
import { analyze } from '../src/chatbot/nlu/matcher.js'
import { firstNames } from '../src/chatbot/nlu/selfIntroductions.js'
import { generatedUtterances } from '../src/chatbot/nlu/generated-utterances.js'
import { typoMap } from '../src/chatbot/nlu/typos.js'

const cases=JSON.parse(await readFile(new URL('./nlu.cases.json',import.meta.url),'utf8'))
let failures=0, passes=0
const perIntent=new Map(),confusions=[],confidence=[]
for(const test of cases){
  const result=test.mode==='rank'?analyze(test.input,test.context||{}):understand(test.input,test.context||{})
  const actual=test.mode==='rank'?result.candidates[0]?.id:result.intentId
  const score=test.mode==='rank'?result.candidates[0]?.score||0:result.confidence||0
  const record=perIntent.get(test.expected)||{pass:0,total:0};record.total+=1
  if(actual===test.expected){passes+=1;record.pass+=1;confidence.push({input:test.input,score,expected:test.expected})}
  else {failures+=1;confusions.push({input:test.input,expected:test.expected,actual});if(confusions.length<30)console.log(`MISS ${JSON.stringify(test.input)} expected=${test.expected} actual=${actual}`)}
  perIntent.set(test.expected,record)
}

const teamIntents=new Set(['joseph','elvis','founders','team','developer','careers','linkedin'])
let introPropertyChecks=0
for(const name of firstNames)for(const phrase of [`i am ${name}`,`am ${name}`,`my name is ${name}`,`${name} here`]){
  introPropertyChecks++
  const result=understand(phrase)
  if(teamIntents.has(result.intentId)||result.blocks.some((block)=>block.type==='founder-cards')){failures++;if(confusions.length<30)confusions.push({input:phrase,expected:'visitor introduction',actual:result.intentId})}
}

// Deterministic one-edit perturbation audit, twenty phrases per intent; lexical fuzzy scoring handles unseen edits.
let typoChecks=0,typoPasses=0
for(const intent of generatedUtterances){
  for(const phrase of intent.examples.slice(0,20)){
    const words=phrase.split(' '),index=words.findIndex((word)=>word.length>=6)
    if(index<0)continue
    const word=words[index],position=Math.max(1,Math.floor(word.length/2))
    words[index]=`${word.slice(0,position)}${word.slice(position+1)}`
    const result=analyze(words.join(' '))
    typoChecks++
    if(result.candidates[0]?.id===intent.id)typoPasses++
  }
}

console.log(`Top-1 accuracy: ${((passes/cases.length)*100).toFixed(1)}% (${passes}/${cases.length})`)
console.log(`Intent accuracy: ${[...perIntent].map(([id,value])=>`${id} ${((value.pass/value.total)*100).toFixed(0)}%`).join(' | ')}`)
console.log(`First-name property: ${introPropertyChecks} checks; ${failures?'failures present':'passed'}`)
console.log(`One-edit typo accuracy: ${typoChecks?((typoPasses/typoChecks)*100).toFixed(1):'n/a'}% (${typoPasses}/${typoChecks}); ${Object.keys(typoMap).length} explicit typo/shorthand mappings`)
console.log(`Lowest-confidence passes: ${confidence.sort((a,b)=>a.score-b.score).slice(0,10).map(({input,score})=>`${score.toFixed(2)} ${input}`).join(' | ')}`)
if(confusions.length)console.log(`Confusions: ${JSON.stringify(confusions.slice(0,30))}`)
if(failures||passes/cases.length<0.95||typoChecks&&typoPasses/typoChecks<0.9)process.exitCode=1
