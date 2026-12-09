import { writeFile } from 'node:fs/promises'
import { generatedUtterances } from '../src/chatbot/nlu/generated-utterances.js'
import { readFile } from 'node:fs/promises'

const regressions=JSON.parse(await readFile(new URL('../tests/nlu.regressions.json',import.meta.url),'utf8'))
const corpus=[]
for(const intent of generatedUtterances)for(const phrase of intent.examples.slice(0,4))corpus.push({input:phrase,expected:intent.id,mode:'rank'})
const cases=[...regressions,...corpus]
await writeFile(new URL('../tests/nlu.cases.json',import.meta.url),`${JSON.stringify(cases,null,2)}\n`)
console.log(`Wrote ${cases.length} labelled NLU cases (${corpus.length} generated corpus checks).`)
