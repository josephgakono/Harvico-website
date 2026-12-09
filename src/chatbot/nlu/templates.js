export const questionTemplates = [
  '{Q} {V} {E}', '{Q} {AUX} {E} {V}', 'can you tell me {Q} {V} {E}',
  'i want to know {Q} {V} {E}', 'please tell me {Q} {V} {E}',
  'hey mavuno {Q} {V} {E}', '{Q} {V} {E} please', '{E} {Q} {V}',
  'nani {V_SW} {E_SW}', 'dev wa {E} ni nani',
]
export const developerSlots = {
  Q:['who','who is','who was','whos','nani','ni nani'],
  V:['developed','built','made','created','coded','designed','programmed','started','founded','owns','runs'],
  AUX:['the one who','someone who'],
  E:['the app','this app','harvico','harvico app','the website','this site','the platform','this platform','this chatbot','you','it','this'],
}
export const wrappers = { prefix:['hi','hey','hello','mavuno','hi mavuno','please','pls','kindly','excuse me','quick question','one more question','i was wondering','just curious','sorry but','by the way','btw'], suffix:['please','pls','thanks','asap','?','??','???','🙏','lol'] }

export function expandTemplate(template, slots) {
  const key=/\{([A-Z_]+)\}/g
  let results=[template]
  for (const match of template.matchAll(key)) {
    const values=slots[match[1]] || []
    results=results.flatMap((phrase)=>values.map((value)=>phrase.replace(match[0],value)))
  }
  return results
}
