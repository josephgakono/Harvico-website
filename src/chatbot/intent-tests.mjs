import { understand } from './engine.js'

const samples = [
  ['What is Harvico?', 'what-is-harvico'], ['tell me about harvico', 'what-is-harvico'], ['harvico ni nini', 'what-is-harvico'], ['what do you do at Harvico', 'what-is-harvico'],
  ['What is your mission?', 'mission'], ['what is your vision', 'mission'], ['why did Harvico start', 'mission'], ['tell me your story', 'mission'],
  ['How does Harvico work?', 'how-it-works'], ['how do I get started?', 'how-it-works'], ['show me the steps', 'how-it-works'], ['explain the marketplace', 'what-is-harvico'],
  ['I am a farmer', 'farmers'], ['for farmers', 'farmers'], ['how can farmers sell produce', 'farmers'], ['naweza kuuza mazao', 'farmers'], ['I grow vegetables', 'farmers'], ['I am a mkulima', 'farmers'],
  ['I am a buyer', 'buyers'], ['for buyers', 'buyers'], ['how can I buy produce', 'buyers'], ['I am a wholesaler', 'buyers'], ['what about buyers', 'buyers'],
  ['Download the app', 'app'], ['is there an app', 'app'], ['how do I install the application', 'app'], ['hw do i dowload the aap', 'app'], ['when is the android app ready', 'app'],
  ['how much are the fees', 'pricing'], ['what is the pricing', 'pricing'], ['is Harvico free', 'pricing'], ['what does it cost', 'pricing'],
  ['contact support', 'contact'], ['how do I contact you', 'contact'], ['email Harvico', 'contact'], ['what is your phone number', 'contact'], ['where can I reach Harvico', 'contact'],
  ['I forgot my password', 'account-support'], ['login problem', 'account-support'], ['help with my account', 'account-support'],
  ['does the contact form send my message', 'privacy-form'], ['what happens to the contact form', 'privacy-form'], ['privacy of my message', 'privacy-form'],
  ['who founded Harvico', 'founders'], ['who started it', 'founders'], ['who are the founders', 'founders'], ['waanzilishi wa Harvico', 'founders'],
  ['who built this site', 'developer'], ['who made Harvico', 'developer'], ['who coded this', 'developer'], ['who built you', 'developer'],
  ['who is Joseph', 'joseph'], ['Joseph Gakono', 'joseph'], ['tell me about Joseph', 'joseph'],
  ['who is Elvis', 'elvis'], ['Elvis Gitonga', 'elvis'], ['tell me about Elvis', 'elvis'],
  ['meet the team', 'team'], ['who works there', 'team'], ['show me your team', 'team'],
  ['partner with Harvico', 'partnership'], ['I want to invest in Harvico', 'partnership'], ['how can we collaborate', 'partnership'],
  ['are you hiring', 'careers'], ['jobs at Harvico', 'careers'], ['internship opportunities', 'careers'],
  ['who made you', 'who-made-mavuno'], ['are you a bot', 'who-made-mavuno'], ['are you human', 'who-made-mavuno'], ['are you ChatGPT', 'who-made-mavuno'],
  ['hello', 'greeting'], ['habari', 'greeting'], ['sasa', 'greeting'], ['niaje', 'greeting'],
  ['thank you', 'thanks'], ['asante', 'thanks'], ['thanks a lot', 'thanks'], ['goodbye', 'goodbye'], ['kwaheri', 'goodbye'],
  ['tell me a joke', 'joke'], ['what does Mavuno mean', 'name-meaning'], ['what can you do', 'capabilities'],
  ['where is Harvico available in Kenya', 'availability'], ['Does Harvico have a privacy page', 'privacy-form'], ['who can use the app', 'faq-1'], ['where is Harvico available', 'availability'],
  ['when should I plant maize', 'seasons'], ['my maize has holes and sawdust in the middle', 'problem-fall-armyworm'], ['how much dap per acre', 'fertiliser'], ['nyanya zangu zinaoza upande wa chini', 'problem-blossom-end-rot'], ['how do I store maize without weevils', 'postharvest'], ['best crop for dry areas', 'dry-areas'], ['which pesticide for aphids', 'problem-aphids'], ['how do I sell my tomatoes', 'selling'], ['my cow is sick', 'livestock-urgent'], ['can you guarantee me 100k per acre', 'no-guarantees'], ['my tomato leaves have tunnels', 'problem-tuta-absoluta'], ['potato leaves have dark patches and white mould', 'problem-potato-late-blight'], ['my banana leaves turn yellow', 'problem-banana-bxw'], ['how to improve soil health', 'soil'], ['how to apply top dressing', 'fertiliser'], ['will drought affect beans', 'dry-areas'], ['forecast for tomorrow', 'weather'], ['what should I spray for pests', 'pesticide-safety'], ['I swallowed pesticide', 'medical-urgent'],
]

samples.push(
  ['When do the long rains come?', 'seasons'], ['Should I plant with the first rain?', 'seasons'], ['When is the short-rains planting window?', 'seasons'],
  ['How do I plant maize?', 'crop-maize'], ['What spacing should I use for maize?', 'crop-maize'], ['How do I grow maize in highlands?', 'crop-maize'], ['How to weed maize early?', 'crop-maize'],
  ['How to choose certified maize seed?', 'seed'], ['Where do I get clean bean seed?', 'seed'], ['How should I prepare tomato seedlings?', 'crop-tomatoes'],
  ['Good soil for beans', 'crop-beans'], ['Should I test soil for maize?', 'soil'], ['What does soil pH mean?', 'soil'], ['How can I improve soil health?', 'soil'],
  ['How do I water vegetables?', 'irrigation'], ['Can drip irrigation save water?', 'irrigation'], ['Should I mulch tomatoes?', 'irrigation'], ['How do I avoid waterlogging?', 'irrigation'],
  ['How do I apply DAP for beans?', 'fertiliser'], ['How much DAP for tomatoes?', 'fertiliser'], ['When should I top dress maize?', 'fertiliser'],
  ['How do I store beans after harvest?', 'postharvest'], ['How do I dry grain safely?', 'postharvest'], ['How do I reduce aflatoxin risk in maize?', 'postharvest'], ['How do I store onions?', 'postharvest'],
  ['How can I prepare produce for the market?', 'selling'], ['How can I prepare vegetables for a wholesaler?', 'selling'], ['How should I grade my produce?', 'selling'],
  ['What can I grow in arid areas?', 'dry-areas'], ['Which crops tolerate drought?', 'dry-areas'], ['What crop works in ASAL areas?', 'dry-areas'],
  ['When should I harvest tomatoes?', 'crop-tomatoes'], ['What spacing for sukuma wiki?', 'crop-kale'], ['How do I grow Irish potatoes?', 'crop-Irish potatoes'],
  ['My onions have thrips', 'problem-thrips'], ['Aphids on kale leaves', 'problem-aphids'], ['Cabbage leaves have holes', 'problem-diamondback-moth'],
  ['Potato late blight symptoms', 'problem-potato-late-blight'], ['Banana Xanthomonas wilt symptoms', 'problem-banana-bxw'], ['Cassava mosaic on leaves', 'problem-cassava-mosaic'],
  ['Coffee leaf rust on my coffee', 'problem-coffee-leaf-rust'], ['Mango fruit fly problem', 'problem-fruit-flies'], ['White powder on cucumber leaves', 'problem-powdery-mildew'],
  ['What should I spray for aphids?', 'problem-aphids'], ['Which pesticide is safe?', 'pesticide-safety'], ['My cow is not eating', 'livestock-urgent'],
  ['Where is the weather forecast?', 'weather'], ['Which seed grows in low rainfall?', 'seed'], ['When should I weed tomatoes?', 'crop-tomatoes'],
  ['How can I sell green grams?', 'selling'], ['What affects the price of mangoes?', 'pricing'], ['My tomato leaves have tunnels', 'problem-tuta-absoluta'],
)

let misses = 0
for (const [question, expected] of samples) {
  const actual = understand(question).intentId
  if (actual !== expected) { misses += 1; console.log(`MISS ${JSON.stringify(question)} expected=${expected} actual=${actual}`) }
}
const accuracy = ((samples.length - misses) / samples.length) * 100
console.log(`Intent accuracy: ${accuracy.toFixed(1)}% (${samples.length - misses}/${samples.length})`)
if (accuracy < 90) process.exitCode = 1
