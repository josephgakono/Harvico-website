import { nluIntents } from '../src/chatbot/nlu/intents.js'
import { typoMap } from '../src/chatbot/nlu/typos.js'
import { generatedUtterances } from '../src/chatbot/nlu/generated-utterances.js'
import { readFile, stat } from 'node:fs/promises'

const errors=[]
const seenIds=new Set(), seenUtterances=new Map()
for (const intent of nluIntents) {
  if (seenIds.has(intent.id)) errors.push(`Duplicate intent id: ${intent.id}`)
  seenIds.add(intent.id)
  if (!intent.utterances || intent.utterances.length < 20) errors.push(`${intent.id}: fewer than 20 utterances`)
  if (!intent.answer) errors.push(`${intent.id}: missing answer route`)
  if (JSON.stringify(intent.answer).includes('TODO')) errors.push(`${intent.id}: answer contains TODO`)
  for (const phrase of intent.utterances || []) {
    const normalized=phrase.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
    const owner=seenUtterances.get(normalized)
    if (owner && owner!==intent.id) errors.push(`Utterance shared by ${owner} and ${intent.id}: ${phrase}`)
    else seenUtterances.set(normalized,intent.id)
  }
}
const total=nluIntents.reduce((sum,intent)=>sum+intent.utterances.length,0)
const generatedTotal=generatedUtterances.reduce((sum,intent)=>sum+intent.examples.length,0)
if(nluIntents.length<150)errors.push(`Only ${nluIntents.length} intents; expected at least 150.`)
if(total<3000)errors.push(`Only ${total} corpus utterances; expected at least 3000.`)
if(generatedTotal<2000)errors.push(`Only ${generatedTotal} generated phrases; expected at least 2000.`)
if(Object.keys(typoMap).length<150)errors.push(`Only ${Object.keys(typoMap).length} typo mappings; expected at least 150.`)
const cases=JSON.parse(await readFile(new URL('../tests/nlu.cases.json',import.meta.url),'utf8'))
if(cases.length<600)errors.push(`Only ${cases.length} regression cases; expected at least 600.`)
const generatedStat=await stat(new URL('../src/chatbot/nlu/generated-utterances.js',import.meta.url))
if(generatedStat.size>400*1024)errors.push(`Generated utterance file is ${generatedStat.size} bytes; split data files below 400 KB.`)
console.log(`NLU lint: ${nluIntents.length} intents, ${total} hand-edited/expanded seed utterances, ${generatedTotal} generated utterances, ${cases.length} cases, ${Object.keys(typoMap).length} typo mappings.`)
if (errors.length) { console.error(errors.slice(0,40).join('\n')); console.error(`${errors.length} NLU lint error(s).`); process.exitCode=1 }
