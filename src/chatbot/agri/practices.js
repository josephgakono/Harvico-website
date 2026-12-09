import { expertLine } from './safety.js'

export const practices = {
  seasons: { text: 'Many parts of Kenya have long rains around March–May and short rains around October–December, but timing varies widely. Plant near reliable local rains and check the Kenya Meteorological Department forecast.', tips: ['Ask a local extension officer about your planting window.', 'Use a variety suited to your rainfall and altitude.', 'Keep a backup plan for delayed or poor rains.'] },
  soil: { text: 'A soil test helps show pH and nutrient needs before you buy fertiliser. Many crops do well around pH 5.5–7, but crop needs differ.', tips: ['Use well-decomposed compost or manure.', 'Rotate legumes with cereals and vegetables.', 'Mulch to hold moisture and protect bare soil.', 'Use contour or terrace practices on slopes.'] },
  fertiliser: { text: 'Fertiliser needs depend on crop, soil and yield goal. Test soil first; phosphorus-rich fertiliser is often used at planting and nitrogen may be top-dressed later, following local recommendations.', tips: ['Do not let fertiliser touch seed directly.', 'Avoid applying before heavy rain.', 'Ask for rates based on a soil test rather than guessing.'] },
  irrigation: { text: 'Water needs depend on crop and soil. Steady moisture at establishment, flowering and fruit or grain fill often matters most.', tips: ['Mulch and consider drip irrigation to reduce water loss.', 'Avoid waterlogging.', 'Water early where possible and check soil moisture.'] },
  postharvest: { text: 'Careful handling after harvest protects quality and buyer confidence.', tips: ['Harvest during cooler hours when practical.', 'Use clean containers and avoid bruising.', 'Sort and grade consistently.', 'Keep produce shaded; use ventilated crates for soft produce.', 'Dry grain thoroughly and keep stores clean and dry.'] },
  marketing: { text: 'Prepare your produce and agree details with buyers before harvest.', tips: ['Know your expected volume and harvest dates.', 'Agree grade, quantity and delivery terms in advance.', 'Keep sale records and compare more than one buyer.', 'Consider a group or cooperative for larger orders.'], harvico: 'Harvico is built to help farmers and buyers connect more directly. Check the app or contact the team for how listings work.' },
  dryAreas: { text: 'Sorghum, millet, cassava and green grams can be options for drier areas, depending on local altitude, rainfall and soils.', tips: ['Ask for drought-tolerant varieties suited to your county.', 'Plant when reliable rains begin.', 'Use mulch, water harvesting and early-maturing varieties where appropriate.'] },
}

export function practiceAnswer(topic, context = {}) {
  const entry = practices[topic]
  return { text: `${entry.text}${context.crop ? ` For ${context.crop}, variety and local conditions still matter.` : ''}`, tips: entry.tips, extra: entry.harvico, follow: [context.crop ? `Tell me more about ${context.crop}` : 'Which crop?', 'Which county are you in?', 'Long or short rains?'], referral: expertLine }
}
