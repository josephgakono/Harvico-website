import { starterSuggestions } from './knowledge.js'

export function suggestionsFor(intentId, role) {
  if (!intentId) return starterSuggestions
  if (intentId.startsWith('crop-') || intentId.startsWith('problem-')) return ['Which county are you in?', 'Long or short rains?', 'Ask about storage']
  if (intentId === 'farmers' || role === 'farmer') return ['Planting tips', 'Pests & diseases', 'Fertiliser & soil', 'Storage & post-harvest', 'Selling my produce', 'Ask about a crop']
  if (intentId === 'buyers' || role === 'buyer') return ['What is Harvico?', 'How do I get started?', 'Contact support']
  return ['How it works', 'I’m a farmer', 'I’m a buyer', 'Contact support']
}
