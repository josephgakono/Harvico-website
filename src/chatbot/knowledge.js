export const facts = {
  brand: { name: 'Harvico', tagline: 'Good food. Fairer journeys.', domain: 'harvico.co.ke' },
  contact: { general: 'info@harvico.co.ke', support: 'harvico.support@harvico.co.ke', phone: '+254 795 053 089', tel: '+254795053089' },
  team: {
    founders: [
      { id: 'joseph', name: 'Joseph Gakono', roles: ['Co-founder', 'Developer'], phone: { display: '+254 795 053 089', tel: '+254795053089' }, email: 'sirg4kono@gmail.com', linkedin: 'https://www.linkedin.com/in/josephgakono' },
      { id: 'elvis', name: 'Elvis Gitonga', roles: ['Co-founder'], phone: { display: '+254 117 258 688', tel: '+254117258688' }, email: 'elvisgmwangi5@gmail.com', linkedin: null },
    ],
  },
  app: { status: 'Android app coming soon', platforms: 'Android', downloadUrl: '/downloads/harvico.apk' },
  commercial: { fees: 'TODO: confirm whether Harvico charges farmers, buyers or wholesalers', payments: 'TODO: confirm supported payment methods', delivery: 'TODO: confirm delivery and transport arrangements', supportHours: 'TODO: confirm support hours and response time' },
  settings: { showFounderPersonalContacts: true },
  todos: ['App availability is determined by whether /downloads/harvico.apk is available', 'Social media links', 'Privacy and terms pages'],
}

export const intents = [
  { id: 'what-is-harvico', patterns: ['what is harvico', 'tell me about harvico', 'harvico ni nini'], keywords: ['harvico', 'marketplace', 'platform', 'about'], text: 'Harvico is a Kenya-focused digital agricultural marketplace connecting farmers with buyers and wholesalers. It aims to make produce easier to discover and trading relationships more direct.', follow: ['how-it-works', 'farmers', 'buyers'], links: [{ label: 'Our story', href: '/about' }] },
  { id: 'mission', patterns: ['what is your mission', 'vision', 'why harvico', 'why was it started'], keywords: ['mission', 'vision', 'story', 'purpose', 'believe'], text: 'Harvico is building simple digital tools that connect farmers directly to buyers and wholesalers. Its vision is a connected food system where farmers reach opportunity, buyers find quality, and communities thrive.' },
  { id: 'how-it-works', patterns: ['how does harvico work', 'how it works', 'how do i get started'], keywords: ['how', 'work', 'marketplace', 'steps'], text: 'Harvico helps farmers showcase produce, while buyers and wholesalers discover what is available and connect with growers. The site says to download the Android app when available, create an account, then follow the steps for your role.', follow: ['farmers', 'buyers', 'app'], links: [{ label: 'Help and FAQs', href: '/help' }] },
  { id: 'farmers', patterns: ['im a farmer', 'for farmers', 'how can farmers sell', 'naweza kuuza mazao'], keywords: ['farmer', 'grower', 'mkulima', 'sell', 'produce'], text: 'Farmers can showcase what is ready and reach more buyers. When the app is available, create an account and follow the farmer steps. You can also contact the team for help getting started.', follow: ['agri-welcome', 'selling', 'contact'], links: [{ label: 'Farmer or buyer enquiry', href: '/contact' }] },
  { id: 'buyers', patterns: ['im a buyer', 'for buyers', 'how can i buy'], keywords: ['buyer', 'customer', 'wholesaler', 'browse', 'source'], text: 'Buyers and wholesalers can browse available produce and connect directly with the people growing it. Harvico is being built for Kenya; specific ordering, payment and delivery arrangements are not listed yet.', follow: ['how-it-works', 'pricing', 'contact'] },
  { id: 'app', patterns: ['download the app', 'is there an app', 'how to install app', 'hw do i dowload the aap'], keywords: ['app', 'download', 'install', 'android'], text: 'Harvico’s Android app is marked “coming soon” on this site. The download button will appear when the APK is available. The site says you can then create an account and follow the steps for your role.', follow: ['contact', 'how-it-works'] },
  { id: 'pricing', patterns: ['how much does it cost', 'fees', 'pricing', 'is harvico free'], keywords: ['price', 'cost', 'fee', 'charge', 'bei'], text: 'I don’t have confirmed information about Harvico’s fees or pricing. Please check with the team before making a decision.', follow: ['contact'], handoff: true },
  { id: 'contact', patterns: ['contact support', 'how do i contact you', 'reach harvico', 'help me'], keywords: ['contact', 'support', 'email', 'call', 'phone', 'reach', 'simu'], text: 'You can reach Harvico at info@harvico.co.ke or +254 795 053 089. For app and account support, email harvico.support@harvico.co.ke.', follow: ['app', 'contact'], contact: true },
  { id: 'account-support', patterns: ['forgot password', 'login problem', 'account help', 'cannot log in'], keywords: ['password', 'login', 'account', 'verification'], text: 'For account or login help, email harvico.support@harvico.co.ke. Never send your password or verification code.', contact: true },
  { id: 'privacy-form', patterns: ['does the contact form send my message', 'privacy', 'what happens to contact form'], keywords: ['privacy', 'data', 'form', 'email', 'sent'], text: 'The contact form opens a prefilled draft in your own email app. Your message is not sent until you choose to send it there. This chat keeps messages in your browser.' },
  { id: 'founders', patterns: ['who founded harvico', 'who started it', 'who are the founders', 'waanzilishi'], keywords: ['founder', 'founders', 'owner', 'started', 'ceo'], text: 'Harvico was founded by Joseph Gakono and Elvis Gitonga. Together they are building a more direct path between farmers, buyers and wholesalers across Kenya.', founderCards: true },
  { id: 'developer', patterns: ['who built this site', 'who made harvico', 'who coded this', 'who built you'], keywords: ['developer', 'built', 'coded', 'made', 'dev', 'engineer'], text: 'Harvico’s platform was built by Joseph Gakono, who is also a co-founder. I’m Mavuno, Harvico’s AI assistant, built by the Harvico team.', founder: 'joseph' },
  { id: 'joseph', patterns: ['who is joseph', 'joseph gakono', 'tell me about joseph'], keywords: ['joseph', 'gakono'], text: 'Joseph Gakono is a co-founder of Harvico and the developer behind the platform. I don’t have more personal details to share, but you can reach him directly.', founder: 'joseph' },
  { id: 'elvis', patterns: ['who is elvis', 'elvis gitonga', 'tell me about elvis'], keywords: ['elvis', 'gitonga'], text: 'Elvis Gitonga is a co-founder of Harvico. I don’t have more personal details to share, but you can reach him directly.', founder: 'elvis' },
  { id: 'team', patterns: ['meet the team', 'your team', 'who works there'], keywords: ['team', 'people', 'staff'], text: 'Harvico’s founders are Joseph Gakono and Elvis Gitonga. Want to join or partner with the team? Tell them a little about yourself.', founderCards: true, links: [{ label: 'Open contact form', href: '/contact' }] },
  { id: 'partnership', patterns: ['partner with you', 'invest in harvico', 'work with harvico'], keywords: ['partner', 'invest', 'sponsor', 'collaborate'], text: 'We welcome conversations with farmers, buyers and partners who share a vision for a more connected food market. Write to info@harvico.co.ke.', contact: true, links: [{ label: 'Open contact form', href: '/contact' }] },
  { id: 'careers', patterns: ['are you hiring', 'jobs at harvico', 'internship', 'volunteer'], keywords: ['jobs', 'hiring', 'career', 'internship', 'volunteer'], text: 'I don’t have open roles listed, but you can introduce yourself to the founders or contact the team.', founderCards: true, links: [{ label: 'Open contact form', href: '/contact' }] },
  { id: 'who-made-mavuno', patterns: ['who made you', 'are you a bot', 'are you human', 'are you chatgpt'], keywords: ['ai', 'bot', 'human', 'chatgpt', 'mavuno'], text: 'I’m Mavuno, an AI assistant built for Harvico by the Harvico team, with Joseph Gakono as developer. I’m here to answer questions about Harvico and farming.', founder: 'joseph' },
  { id: 'greeting', patterns: ['hello', 'hi', 'habari', 'sasa', 'mambo vipi', 'niaje'], keywords: ['hello', 'hi', 'habari', 'sasa', 'niaje', 'mambo'], text: 'Habari! I’m Mavuno, Harvico’s AI assistant. What would you like to know?', follow: ['what-is-harvico', 'farmers', 'buyers'] },
  { id: 'thanks', patterns: ['thank you', 'thanks', 'asante'], keywords: ['thanks', 'thank', 'asante'], text: 'Karibu! I’m here if another question comes up.' },
  { id: 'goodbye', patterns: ['bye', 'goodbye', 'kwaheri'], keywords: ['bye', 'goodbye', 'kwaheri'], text: 'Kwaheri, and all the best with your day.' },
  { id: 'joke', patterns: ['tell me a joke', 'say something funny'], keywords: ['joke', 'funny'], text: 'Why did the tomato blush? It saw the salad dressing.' },
  { id: 'name-meaning', patterns: ['what does mavuno mean', 'mavuno meaning'], keywords: ['mavuno', 'mean', 'meaning'], text: '“Mavuno” means “harvest” in Swahili. A fitting name for a guide to Harvico.' },
  { id: 'capabilities', patterns: ['what can you do', 'help'], keywords: ['help', 'can', 'do'], text: 'I can explain Harvico, how it works, the app, support, the team, and share general farming guidance for Kenyan growers.', follow: ['what-is-harvico', 'farmers', 'app', 'contact'] },
  { id: 'out-of-scope', patterns: ['weather today', 'politics', 'write code'], keywords: ['weather', 'politics', 'code'], text: 'I’m best at Harvico and practical farming questions. I don’t have live weather; for forecasts, check the Kenya Meteorological Department or local radio.' },
]

export const starterSuggestions = ['What is Harvico?', 'I’m a farmer', 'I’m a buyer', 'Download the app', 'Contact support', 'Meet the team']

export function listTodos(value = facts) {
  return Object.entries(value).flatMap(([key, entry]) => {
    if (typeof entry === 'string' && entry.includes('TODO')) return [`${key}: ${entry}`]
    if (entry && typeof entry === 'object') return listTodos(entry).map((todo) => `${key}.${todo}`)
    return []
  }).concat(value === facts ? facts.todos : [])
}

if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) console.warn('Unfilled Harvico chatbot knowledge:', listTodos())
