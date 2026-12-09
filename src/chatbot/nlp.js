const replacements = { "i'm": 'i am', "you're": 'you are', "don't": 'do not', "can't": 'cannot', "it's": 'it is', "what's": 'what is', "how's": 'how is', "i've": 'i have', "i'll": 'i will', "doesn't": 'does not', "isn't": 'is not', 'hw': 'how', 'u': 'you', 'plz': 'please', 'app': 'application', 'aap': 'application', 'dowload': 'download', 'dwnload': 'download', 'mkulima': 'farmer', 'wanunuzi': 'buyers', 'kuuza': 'sell', 'mazao': 'produce', 'bei': 'price', 'gharama': 'cost', 'mbolea': 'fertilizer', 'dawa': 'pesticide', 'wadudu': 'pests', 'magonjwa': 'diseases', 'mbegu': 'seed', 'shamba': 'farm', 'mavuno': 'harvest', 'mvua': 'rain', 'ukame': 'drought', 'mahindi': 'maize', 'maharagwe': 'beans', 'viazi': 'potato', 'nyanya': 'tomatoes', 'sukuma wiki': 'kale', 'kabichi': 'cabbage', 'vitunguu': 'onions', 'ndizi': 'bananas', 'parachichi': 'avocado', 'embe': 'mango', 'mihogo': 'cassava', 'mtama': 'sorghum', 'ulezi': 'millet', 'kahawa': 'coffee', 'chai': 'tea', 'vegetables': 'vegetables' }

export function normalize(value = '') {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/sukuma wiki/g, 'kale').replace(/[^\p{L}\p{N}\s'-]/gu, ' ').replace(/\s+/g, ' ').trim().split(' ').map((word) => replacements[word] || (word === 'spacing' ? word : word.replace(/(ing|ed|es|s)$/u, (suffix) => word.length > 5 ? '' : suffix))).join(' ')
}

export function editDistance(left, right) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = row[0]
    row[0] = i
    for (let j = 1; j <= right.length; j += 1) {
      const above = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1))
      diagonal = above
    }
  }
  return row[right.length]
}
