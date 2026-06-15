import type { WordEntry, WordPack } from '../types'

export const WORD_PACKS: WordPack[] = [
  {
    category: 'animals',
    name: 'Animals',
    emoji: '🦁',
    words: [
      { text: 'EAGLE', clue: 'Bird of prey with exceptional vision', category: 'animals' },
      { text: 'TIGER', clue: 'Striped Asian big cat', category: 'animals' },
      { text: 'WHALE', clue: 'Largest mammal on Earth', category: 'animals' },
      { text: 'PANDA', clue: 'Black and white bear from China', category: 'animals' },
      { text: 'COBRA', clue: 'Venomous snake that spreads a hood', category: 'animals' },
      { text: 'HYENA', clue: 'Spotted African predator with a distinctive laugh', category: 'animals' },
      { text: 'BISON', clue: 'Large North American bovine', category: 'animals' },
      { text: 'MOOSE', clue: 'Largest member of the deer family', category: 'animals' },
      { text: 'OTTER', clue: 'Semi-aquatic mammal that holds hands while sleeping', category: 'animals' },
      { text: 'RAVEN', clue: "Intelligent black bird from Poe's famous poem", category: 'animals' },
      { text: 'GECKO', clue: 'Wall-climbing lizard with adhesive toe pads', category: 'animals' },
      { text: 'CRANE', clue: 'Long-legged wading bird known for graceful dances', category: 'animals' },
      { text: 'TAPIR', clue: 'South American mammal with a prehensile nose', category: 'animals' },
      { text: 'DINGO', clue: 'Wild dog native to Australia', category: 'animals' },
      { text: 'KOALA', clue: 'Australian marsupial that eats eucalyptus leaves', category: 'animals' },
    ],
  },
  {
    category: 'science',
    name: 'Science',
    emoji: '🔬',
    words: [
      { text: 'QUARK', clue: 'Fundamental particle inside protons and neutrons', category: 'science' },
      { text: 'LASER', clue: 'Device emitting coherent focused light', category: 'science' },
      { text: 'ORBIT', clue: 'Curved path of an object around a celestial body', category: 'science' },
      { text: 'COMET', clue: 'Icy space body with a luminous tail near the sun', category: 'science' },
      { text: 'PRISM', clue: 'Transparent object that splits light into a rainbow', category: 'science' },
      { text: 'OZONE', clue: 'Atmospheric layer that absorbs harmful UV radiation', category: 'science' },
      { text: 'CLONE', clue: 'Genetically identical copy of an organism', category: 'science' },
      { text: 'ALLOY', clue: 'Mixture of two or more metals', category: 'science' },
      { text: 'RADAR', clue: 'System detecting objects using radio wave reflection', category: 'science' },
      { text: 'ALGAE', clue: 'Photosynthetic aquatic organisms', category: 'science' },
      { text: 'VIRUS', clue: 'Microscopic infectious agent that hijacks cells', category: 'science' },
      { text: 'IONIC', clue: 'Type of bond involving oppositely charged ions', category: 'science' },
      { text: 'DECAY', clue: 'Radioactive breakdown of an unstable atomic nucleus', category: 'science' },
      { text: 'PULSE', clue: 'Rhythmic pressure wave felt in an artery', category: 'science' },
      { text: 'METAL', clue: 'Shiny conductive solid element like iron or gold', category: 'science' },
    ],
  },
  {
    category: 'geography',
    name: 'Geography',
    emoji: '🌍',
    words: [
      { text: 'DELTA', clue: 'Triangular land formation at a river mouth', category: 'geography' },
      { text: 'FJORD', clue: 'Narrow sea inlet carved by glaciers in Scandinavia', category: 'geography' },
      { text: 'TUNDRA', clue: 'Treeless Arctic terrain with frozen subsoil', category: 'geography' },
      { text: 'ATOLL', clue: 'Ring-shaped coral reef enclosing a lagoon', category: 'geography' },
      { text: 'GORGE', clue: 'Deep narrow valley with steep rocky sides', category: 'geography' },
      { text: 'LAGOON', clue: 'Shallow coastal water body separated from the sea', category: 'geography' },
      { text: 'CANYON', clue: 'Deep rocky gorge carved by a river over millennia', category: 'geography' },
      { text: 'STRAIT', clue: 'Narrow waterway connecting two larger bodies of water', category: 'geography' },
      { text: 'STEPPE', clue: 'Vast flat treeless grassland of Eurasia', category: 'geography' },
      { text: 'BAYOU', clue: 'Slow-moving marshy tributary in the American South', category: 'geography' },
      { text: 'PLATEAU', clue: 'Flat-topped elevated landform rising above surroundings', category: 'geography' },
      { text: 'GEYSER', clue: 'Hot spring that periodically erupts a column of water', category: 'geography' },
      { text: 'MONSOON', clue: 'Seasonal wind pattern bringing intense rainfall', category: 'geography' },
      { text: 'ISTHMUS', clue: 'Narrow strip of land connecting two larger landmasses', category: 'geography' },
      { text: 'SAVANNA', clue: 'Tropical grassland with scattered trees in Africa', category: 'geography' },
    ],
  },
  {
    category: 'food',
    name: 'Food',
    emoji: '🍜',
    words: [
      { text: 'SUSHI', clue: 'Japanese dish featuring vinegared rice and seafood', category: 'food' },
      { text: 'PASTA', clue: 'Italian staple made from wheat dough in many shapes', category: 'food' },
      { text: 'CURRY', clue: 'Spiced South Asian dish served with rice or bread', category: 'food' },
      { text: 'MANGO', clue: 'Sweet tropical stone fruit with orange flesh', category: 'food' },
      { text: 'TACOS', clue: 'Mexican street food in folded corn tortillas', category: 'food' },
      { text: 'LENTIL', clue: 'Small protein-rich lens-shaped legume', category: 'food' },
      { text: 'PAPAYA', clue: 'Tropical orange fruit with black seeds in the center', category: 'food' },
      { text: 'SORBET', clue: 'Dairy-free frozen fruit dessert lighter than ice cream', category: 'food' },
      { text: 'KIMCHI', clue: 'Korean fermented spicy vegetable dish', category: 'food' },
      { text: 'QUINOA', clue: 'Protein-rich South American pseudocereal grain', category: 'food' },
      { text: 'MOCHI', clue: 'Japanese sweet rice cake with soft chewy texture', category: 'food' },
      { text: 'WAFFLE', clue: 'Batter cake cooked in a grid-patterned iron', category: 'food' },
      { text: 'GARLIC', clue: 'Pungent bulb used as a flavor base in cooking', category: 'food' },
      { text: 'TRUFFLE', clue: 'Rare underground fungus prized in French cuisine', category: 'food' },
      { text: 'PAPRIKA', clue: 'Red spice made from dried ground sweet peppers', category: 'food' },
    ],
  },
  {
    category: 'tech',
    name: 'Tech',
    emoji: '💻',
    words: [
      { text: 'PIXEL', clue: 'Smallest unit of a digital image or display', category: 'tech' },
      { text: 'CACHE', clue: 'Temporary storage for frequently accessed data', category: 'tech' },
      { text: 'TOKEN', clue: 'Authentication credential or lexical unit in a parser', category: 'tech' },
      { text: 'KERNEL', clue: 'Core of an operating system managing hardware', category: 'tech' },
      { text: 'BINARY', clue: 'Base-2 number system using only 0s and 1s', category: 'tech' },
      { text: 'ROUTER', clue: 'Network device that forwards data packets', category: 'tech' },
      { text: 'SERVER', clue: 'Computer providing resources or services to clients', category: 'tech' },
      { text: 'CODEC', clue: 'Algorithm for encoding and decoding digital media', category: 'tech' },
      { text: 'QUERY', clue: 'Request to retrieve or modify data in a database', category: 'tech' },
      { text: 'THREAD', clue: 'Lightweight unit of concurrent program execution', category: 'tech' },
      { text: 'STACK', clue: 'LIFO data structure or set of tech layers', category: 'tech' },
      { text: 'PROXY', clue: 'Intermediary server handling requests on behalf of clients', category: 'tech' },
      { text: 'ARRAY', clue: 'Ordered collection of elements at indexed positions', category: 'tech' },
      { text: 'CLOUD', clue: 'Remote servers accessed over the internet for storage', category: 'tech' },
      { text: 'SCRIPT', clue: 'Sequence of programmatic instructions run by an interpreter', category: 'tech' },
    ],
  },
]

export function getWordPack(category: string): WordPack | undefined {
  return WORD_PACKS.find((p) => p.category === category)
}

export function shuffleWords(words: WordEntry[]): WordEntry[] {
  const arr = [...words]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
