export const languageMarkers = {
  sw: `habari ndio hapana asante tafadhali nataka naomba nawezaje ninaweza naweza wapi lini nani nini kwa nini vipi ngapi mkulima mnunuzi mazao shamba mbegu mbolea wadudu kuuza kununua kulipa msaada sawa poa pole karibu kwaheri`.split(' '),
  sheng: `niaje sasa mambo bro msee ocha mboga cheki fiti mazee buda dem wasee ngori doh`.split(' '),
}

export function detectLanguage(text, previous = 'en') {
  const tokens = text.toLowerCase().split(/\s+/)
  const score = (list) => tokens.filter((token) => list.includes(token)).length
  const sw = score(languageMarkers.sw), sheng = score(languageMarkers.sheng)
  if (sw + sheng >= 2) return 'sw'
  if (sw + sheng === 1 && previous !== 'en') return previous
  return 'en'
}

export const socialTypes = {
  greeting: { cues: `hi hello hey heya there hiya yo sup howdy hallo gm morning evening habari hujambo hamjambo mambo sasa niaje vipi wassup whatsup salaam shikamoo`.split(' '), replies: ['Habari! I’m Mavuno, Harvico’s assistant. What can I help with?', 'Hi there! Ask me about Harvico or farming in Kenya.', 'Hey! I’m here to help with Harvico and growing questions.', 'Karibu! What would you like to know?'] },
  howareyou: { cues: ['how are you','how are you doing','how r u','how is it going','you good','u good','are you okay','how is your day','uko poa','u poa','you poa','you are poa','uko aje','habari yako','mambo vipi','unaendeleaje'], replies: ['I’m doing well, thanks for asking! Ready to help with Harvico or farming.', 'Fresh as morning dew! What can I help you with?', 'Poa sana, asante! What would you like to know?', 'I’m good and ready to help. What’s on your mind?'] },
  thanks: { cues: ['thanks','thank you','thank u','thx','tnx','much appreciated','asante','shukran','nashukuru'], replies: ['You’re welcome! Anything else I can help with?', 'Karibu! Let me know if another question comes up.', 'Glad to help. What else would you like to know?', 'Happy to help!'] },
  goodbye: { cues: ['bye','goodbye','see you','later','take care','kwaheri','tutaonana','baadaye'], replies: ['Kwaheri, and all the best with your day.', 'Take care! I’ll be here if you need anything.', 'Goodbye! Wishing you a good day.', 'See you next time!'] },
  sorry: { cues: ['sorry','my bad','apologies','pole','samahani','oops'], replies: ['No worries. How can I help?', 'It’s okay. What would you like to know?', 'Hakuna shida. What can I help with?', 'Thanks for saying so.'] },
  compliment: { cues: ['awesome','nice','cool','well done','good job','smart','helpful','amazing','hongera','safi','fiti','mzuri'], replies: ['Asante! I’m glad to help.', 'Thanks! What else can I help with?', 'That’s kind of you. Karibu!', 'Thank you!'] },
  insult: { cues: ['stupid','useless','dumb','idiot','bad bot','you suck','rubbish','mjinga'], replies: ['I’m sorry I wasn’t helpful. Tell me what you need and I’ll try again.', 'Sorry about that. How can I make this more useful?', 'I’ll try to do better. What question should I answer?', 'Pole. Tell me what you’re looking for.'] },
  laugh: { cues: ['lol','lmao','haha','hehe','rofl'], replies: ['😄 What else can I help with?', 'Glad that got a laugh!', '😄 Karibu!', 'Ha! Ask me anything about Harvico or farming.'] },
  affirm: { cues: ['yes','yeah','yep','yup','sure','ok','okay','alright','sawa','ndio','correct','exactly','continue','go on'], replies: ['Sawa. What would you like to do next?', 'Okay! How can I help?', 'Got it. Go ahead with your question.', 'Great. What would you like to know?'] },
  deny: { cues: ['no','nope','nah','not really','hapana','sitaki'], replies: ['Okay. What would help instead?', 'Sawa, let me know what you need.', 'Understood. You can ask me something else.', 'Got it.'] },
  confused: { cues: ['huh','i dont understand','i dont get it','what do you mean','sielewi','explain again','repeat','say again'], replies: ['Sorry, let me put it another way. What part should I clarify?', 'I can explain that differently. Which part was unclear?', 'Pole! Tell me which part you want me to repeat.', 'I’ll try again—what should I clarify?'] },
  whoareyou: { cues:['who are you','what are you','what is your name','are you a bot','are you human','are you real','are you ai','who made you','who built you','wewe ni nani','jina lako nani'],replies:['I’m Mavuno, Harvico’s AI assistant. I can help with Harvico and farming questions.','My name is Mavuno. I’m Harvico’s AI assistant.','I’m Mavuno, here to answer questions about Harvico and farming in Kenya.','Mavuno here! I can explain Harvico or share general farming guidance.'] },
  whatcanyoudo: { cues:['what can you do','how can you help','what do you know','what can i ask you','help menu','capabilities'],replies:['I can answer questions about Harvico, its app and support, and share general farming guidance.','Ask me about the marketplace, support, crops, seasons or common farm problems.','I can help with Harvico information and practical farming topics.','Try asking about growing a crop, the app, or contacting support.'] },
  smalltalk_misc: { cues:['tell me a joke','say something funny','make me laugh','are you married','do you eat','where do you live','how old are you','do you sleep','i am bored','riddle'],replies:['I’m Mavuno, so I spend my time thinking about harvests. What can I help with?','Why did the tomato blush? It saw the salad dressing.','I don’t have a home or age, but I can help with Harvico and farming.','Want to hear a farm joke or ask about a crop?'] },
}

export function detectSocial(text) {
  const normalized = text.toLowerCase()
  if (/\b(?:how are you|how r u|you good|u good|you poa|you are poa|uko poa|u poa|uko aje|mambo vipi|habari yako)\b/.test(normalized)) return 'howareyou'
  if (/\b(?:thank|thanks|thx|tnx|asante|shukran)\b/.test(normalized)) return 'thanks'
  if (/\b(?:bye|goodbye|kwaheri|tutaonana|baadaye)\b/.test(normalized)) return 'goodbye'
  if (/\b(?:sorry|apologies|samahani|pole)\b/.test(normalized)) return 'sorry'
  if(/\b(?:who are you|what are you|what is your name|are you a bot|are you human|are you real|who made you|who built you|wewe ni nani|jina lako nani)\b/.test(normalized))return 'whoareyou'
  if(/\b(?:what can you do|how can you help|what do you know|what can i ask you|help menu|capabilities)\b/.test(normalized))return 'whatcanyoudo'
  if(/\b(?:tell me a joke|say something funny|make me laugh|are you married|do you eat|where do you live|how old are you|do you sleep|i am bored|riddle)\b/.test(normalized))return 'smalltalk_misc'
  if(/\b(?:you are|youre|youre a|youre an)\s+(?:very )?(?:helpful|smart|awesome|amazing|great|the best|useless|stupid|dumb|idiot)\b/.test(normalized))return /useless|stupid|dumb|idiot/.test(normalized)?'insult':'compliment'
  const tokens = normalized.split(/\s+/)
  for (const [type, data] of Object.entries(socialTypes)) if (tokens.some((token) => data.cues.includes(token))) return type
  return null
}

export function socialReply(type, turn = 0, language = 'en') {
  const variants = socialTypes[type]?.replies || socialTypes.greeting.replies
  const swahili={
    greeting:['Habari! Karibu, naweza kukusaidia na nini?','Hujambo! Uliza kuhusu Harvico au kilimo.','Sasa! Ninaweza kukusaidia vipi leo?','Karibu Mavuno. Una swali gani?'],
    howareyou:['Niko salama, asante! Naweza kukusaidia na nini?','Poa sana, asante kwa kuuliza. Ungependa kujua nini?','Niko vizuri. Uliza kuhusu Harvico au kilimo.','Asante! Niko tayari kukusaidia.'],
    thanks:['Karibu! Kuna jambo lingine nikusaidie?','Asante kwa kuuliza. Nipo hapa ukihitaji msaada.','Furaha yangu kukusaidia. Una swali lingine?','Karibu sana!'],
    goodbye:['Kwaheri, uwe na siku njema!','Tutaonana tena. Kila la heri!','Baadaye! Nipo hapa ukihitaji msaada.','Kwaheri na asante kwa kutembelea.'],
    sorry:['Hakuna shida. Nikusaidie vipi?','Usijali. Una swali gani?','Sawa, nipo hapa kukusaidia.','Pole, niambie unahitaji nini.'],
    compliment:['Asante! Nimefurahi kusaidia.','Ahsante sana. Nikusaidie na nini kingine?','Asante kwa maneno mazuri!','Karibu, furaha yangu.'],
    insult:['Samahani kama sikukusaidia. Niambie unahitaji nini.','Pole kwa hilo. Nitajaribu tena.','Samahani, nifafanue unachotafuta.','Nitajitahidi kusaidia vizuri zaidi.'],
    laugh:['😄 Nikusaidie na nini kingine?','Nimefurahi umecheka!','😄 Karibu!','Unaweza kuniuliza kuhusu Harvico au kilimo.'],
    affirm:['Sawa. Ungependa kufanya nini sasa?','Ndiyo, niambie swali lako.','Nimekuelewa. Nikusaidie vipi?','Sawa kabisa!'],
    deny:['Sawa. Unahitaji msaada gani badala yake?','Nimekuelewa. Niambie unachotafuta.','Hakuna shida. Uliza jambo lingine.','Sawa, nipo hapa ukihitaji.'],
    confused:['Samahani. Ni sehemu gani nifafanue?','Nitaeleza tena kwa njia rahisi.','Pole! Ungependa nirudie nini?','Niambie ni sehemu gani haiko wazi.'],
  }
  if(language==='sw'&&swahili[type])return swahili[type][turn%swahili[type].length]
  return variants[turn % variants.length]
}
