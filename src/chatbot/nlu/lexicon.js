import { cropsByName } from '../agri/crops.js'

export const counties = `Baringo Bomet Bungoma Busia Elgeyo-Marakwet Embu Garissa Homa-Bay Isiolo Kajiado Kakamega Kericho Kiambu Kilifi Kirinyaga Kisii Kisumu Kitui Kwale Laikipia Lamu Machakos Makueni Mandera Marsabit Meru Migori Mombasa Murang'a Nairobi Nakuru Nandi Narok Nyamira Nyandarua Nyeri Samburu Siaya Taita-Taveta Tana-River Tharaka-Nithi Trans-Nzoia Turkana Uasin-Gishu Vihiga Wajir West-Pokot`.split(' ')
export const towns = `Nairobi Mombasa Kisumu Nakuru Eldoret Thika Nyeri Meru Kakamega Kitale Garissa Malindi Naivasha Machakos Embu Kericho Bungoma Kisii Homa-Bay Lodwar Narok Nanyuki Isiolo Voi Kilifi Lamu Wajir Marsabit Kajiado Ruiru Kiambu Limuru Murang'a Busia Webuye Mumias Migori Siaya Taveta`.split(' ')
export const crops = Object.values(cropsByName).flatMap((crop) => [crop.id, ...(crop.names || [])])

export const entityLexicon = {
  APP: ['app','application','apk','android app','mobile app','phone app','harvico app','ios','iphone app','play store','playstore','software','program'],
  WEBSITE: ['website','site','web','web page','webpage','platform','harvico.co.ke','portal','online'],
  ORG: ['harvico','harvico kenya','company','the company','your company','you guys','team','the team','startup','business','brand','organisation','organization'],
  BOT: ['mavuno','you','this bot','the bot','chatbot','assistant','ai','this ai','robot','chat'],
  FOUNDER: ['founder','founders','co-founder','cofounder','owner','owners','ceo','boss','waan zilishi','mwanzilishi','mmiliki'],
  DEVELOPER: ['developer','dev','devs','programmer','coder','engineer','software engineer','web developer','app developer','tech guy','it guy','techie','builder','designer'],
  PERSON: ['joseph','gakono','joseph gakono','joe','elvis','gitonga','elvis gitonga','mwangi'],
  ROLE: ['farmer','farmers','mkulima','wakulima','grower','producer','smallholder','buyer','buyers','customer','mnunuzi','wanunuzi','shopper','consumer','retailer','hotel','restaurant','supermarket','wholesaler','trader','broker','distributor','aggregator','mama mboga'],
  PRICE: ['price','prices','cost','costs','how much','fee','fees','charge','commission','subscription','free','pay','bei','gharama','malipo','bure'],
  PAYMENT: ['mpesa','m-pesa','till','airtel money','card','visa','bank','payment','escrow','refund','invoice','receipt','lipa'],
  DELIVERY: ['delivery','deliver','transport','logistics','pickup','pick up','courier','shipping','truck','lorry','matatu','boda','usafirishaji','usafiri'],
  SUPPORT: ['help','support','customer care','customer service','assistance','complaint','problem','issue','bug','error','not working','stuck','msaada','shida','tatizo'],
  CONTACT: ['contact','call','phone','number','whatsapp','email','mail','reach','talk to','speak to','address','location','office','visit','simu','wasiliana','piga simu'],
  SAFETY: ['safe','safety','secure','security','scam','fraud','trust','trusted','legit','legitimate','genuine','verified','verification','privacy','data','hacker','usalama','utapeli'],
  PLACE: [...counties, ...towns], CROP: crops,
  MONEY: ['money','shilling','shillings','ksh','kes','mpesa','price','fee','cost'],
  TIME: ['today','tomorrow','yesterday','now','soon','when','morning','afternoon','evening','week','month','season','long rains','short rains'],
}

export const questionCues = {
  who:['who','who is','who are','who was','who made','who owns','nani','ni nani','mtu gani'],
  what:['what','what is','what are','nini','ni nini','kitu gani'],
  where:['where','location','place','wapi','iko wapi'],
  when:['when','what time','which day','lini','saa ngapi'],
  why:['why','how come','for what reason','kwa nini','mbona'],
  how:['how','how do i','how can i','how to','how does','namna gani','vipi','jinsi gani'],
  'how-much':['how much','how many','price of','cost of','bei gani','ngapi','shilingi ngapi'],
  which:['which','what kind','what type','ipi','gani'],
  yesno:['is','are','do','does','can','could','will','would','should','may','je','kuna','ni kweli','naweza'],
  command:['tell me','show me','give me','explain','describe','list','help me','i want','i need','i would like','nataka','nipe','nieleze','nionyeshe'],
}

export const lemmas = {
  BUILD:['build','built','develop','developed','make','made','create','created','design','designed','code','coded','program','programmed','engineer','wrote','kutengeneza','alitengeneza'],
  FOUND:['found','founded','start','started','establish','established','launch','launched','begin','began','own','owns','run','runs','kuanzisha','alianzisha'],
  ACQUIRE:['download','downloaded','install','installed','get','obtain','available','availability','release','apk','play store','kupakua','kupata'],
  BUY:['buy','purchase','order','shop','source','find produce','procure','kununua','nunua'],
  SELL:['sell','list','post','advertise','market my','supply','offload','kuuza','nauza'],
  JOIN:['join','sign up','signup','register','create account','open account','onboard','enrol','kujiunga','jisajili'],
  LOGIN:['log in','login','sign in','password','forgot password','reset','locked out','cant access','otp'],
  PAY:['pay','payment','checkout','send money','receive money','withdraw','deposit','lipa','kulipa'],
  DELIVER:['deliver','delivery','transport','ship','pick up','collect','move goods','kusafirisha','kuleta'],
  CONTACT:['contact','call','phone','email','whatsapp','message','reach','talk','speak','write to','text','wasiliana','piga'],
  TRUST:['trust','verify','scam','cheat','fraud','protect','secure','guarantee','legit','kuamini'],
  COST:['cost','charge','pay for','price','subscription','commission','fee','gharimu'],
  WORK:['work','works','function','operate','process','steps','flow','in kufanya kazi'],
  HELP:['help','assist','support','guide','advise','saidia','msaada'],
  LEARN:['learn','teach','train','training','tips','advice','ushauri'],
  GROW:['grow','plant','sow','cultivate','farm','kulima','panda','kupanda'],
  HARVEST:['harvest','pick','reap','kuvuna'], STORE:['store','storage','keep','preserve','dry','kuhifadhi'],
}
