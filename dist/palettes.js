// Original artistic inspiration with five named colors per palette.
// Preview order: accent, primary, secondary, background, text.
export const CATEGORIES = [
  {
    "id": "all",
    "label": "All palettes"
  },
  {
    "id": "serene",
    "label": "Soft & serene"
  },
  {
    "id": "earthy",
    "label": "Warm & earthy"
  },
  {
    "id": "bold",
    "label": "Bold & playful"
  },
  {
    "id": "traditional",
    "label": "Traditional"
  }
];

export const PALETTES = [
  {
    "id": "quiet-mornings",
    "name": "Quiet mornings",
    "category": "serene",
    "description": "A little sunshine, a little sage. Gentle colors for slower days.",
    "tags": [
      "sage",
      "yellow",
      "healing",
      "calm",
      "natural",
      "wellness"
    ],
    "colors": [
      "#FFE3A7",
      "#A7B892",
      "#E8DDC6",
      "#F7F5EB",
      "#435744"
    ],
    "names": [
      "Butter yellow",
      "Sage leaf",
      "Oat linen",
      "Soft ivory",
      "Forest ink"
    ],
    "image": "quiet-mornings.jpg"
  },
  {
    "id": "rosewater",
    "name": "Rosewater",
    "category": "serene",
    "description": "Dusty rose and lavender, grounded by the richness of mulberry.",
    "tags": [
      "pink",
      "rose",
      "romantic",
      "lavender",
      "beauty",
      "soft"
    ],
    "colors": [
      "#D8B4B6",
      "#6E3B4B",
      "#B89BBF",
      "#F7F2EE",
      "#493541"
    ],
    "names": [
      "Dusty rose",
      "Mulberry wine",
      "Lilac silk",
      "Petal cream",
      "Plum ink"
    ],
    "image": "rosewater.jpg"
  },
  {
    "id": "blue-hour",
    "name": "Blue hour",
    "category": "bold",
    "description": "Royal blue meets sun-warmed apricot for a fresh, confident contrast.",
    "tags": [
      "blue",
      "orange",
      "apricot",
      "cinematic",
      "contrast",
      "playful"
    ],
    "colors": [
      "#2855C5",
      "#F0B58D",
      "#AFCBDA",
      "#F7F2E8",
      "#17304F"
    ],
    "names": [
      "Royal blue",
      "Apricot glow",
      "Sea salt blue",
      "Vanilla cloud",
      "Midnight navy"
    ],
    "image": "blue-hour.jpg"
  },
  {
    "id": "sea-glass",
    "name": "Sea glass",
    "category": "serene",
    "description": "Cool water, pale mineral tones, and the stillness of the shore.",
    "tags": [
      "teal",
      "blue",
      "green",
      "ocean",
      "fresh",
      "spa"
    ],
    "colors": [
      "#85BAC4",
      "#9BC9BA",
      "#CDD9D4",
      "#F4F7F1",
      "#294F53"
    ],
    "names": [
      "Tidal blue",
      "Seafoam glass",
      "Pebble mist",
      "Salt white",
      "Deep lagoon"
    ],
    "image": "sea-glass.jpg"
  },
  {
    "id": "lavender-haze",
    "name": "Lavender haze",
    "category": "serene",
    "description": "Airy lilac, a hint of blush, and a quiet graphite finish.",
    "tags": [
      "purple",
      "lavender",
      "pastel",
      "dreamy",
      "romantic",
      "soft"
    ],
    "colors": [
      "#B9A6D2",
      "#D9BDC9",
      "#D8D5E1",
      "#F7F3F1",
      "#484353"
    ],
    "names": [
      "Lavender mist",
      "Rose veil",
      "Moonstone gray",
      "Almond milk",
      "Violet graphite"
    ],
    "image": "lavender-haze.jpg"
  },
  {
    "id": "cloud-study",
    "name": "Cloud study",
    "category": "serene",
    "description": "Soft sky blue and warm neutrals for a clear, breathable canvas.",
    "tags": [
      "blue",
      "neutral",
      "minimal",
      "clean",
      "ui",
      "calm"
    ],
    "colors": [
      "#AFCBDA",
      "#C9D2D5",
      "#E2D3BE",
      "#F5F7F6",
      "#3D5360"
    ],
    "names": [
      "Cloud blue",
      "Shell gray",
      "Warm sand",
      "Vapor white",
      "Slate harbor"
    ],
    "image": "cloud-study.jpg"
  },
  {
    "id": "terracotta-table",
    "name": "Terracotta table",
    "category": "earthy",
    "description": "Sun-baked clay, peach, and linen bring a welcoming warmth.",
    "tags": [
      "terracotta",
      "orange",
      "brown",
      "warm",
      "organic",
      "packaging"
    ],
    "colors": [
      "#BA6D4D",
      "#E5B39B",
      "#C3AA7E",
      "#F4EADF",
      "#553D32"
    ],
    "names": [
      "Terracotta clay",
      "Peach plaster",
      "Raw honey",
      "Linen cream",
      "Espresso bark"
    ],
    "image": "terracotta-table.jpg"
  },
  {
    "id": "olive-grove",
    "name": "Olive grove",
    "category": "earthy",
    "description": "Leafy greens and harvest gold, with room for natural texture.",
    "tags": [
      "green",
      "olive",
      "yellow",
      "nature",
      "earth",
      "food"
    ],
    "colors": [
      "#7A8955",
      "#B8BC91",
      "#D4B878",
      "#F1EBD9",
      "#354832"
    ],
    "names": [
      "Olive leaf",
      "Dried sage",
      "Harvest gold",
      "Wheat linen",
      "Cypress shade"
    ],
    "image": "olive-grove.jpg"
  },
  {
    "id": "amber-afternoon",
    "name": "Amber afternoon",
    "category": "earthy",
    "description": "Honeyed light and cocoa tones for an understated, tactile identity.",
    "tags": [
      "amber",
      "gold",
      "brown",
      "warm",
      "luxury",
      "packaging"
    ],
    "colors": [
      "#B68956",
      "#D7B88F",
      "#8E705F",
      "#F3E7D7",
      "#49372E"
    ],
    "names": [
      "Amber honey",
      "Caramel oat",
      "Cocoa suede",
      "Warm parchment",
      "Dark cacao"
    ],
    "image": "amber-afternoon.jpg"
  },
  {
    "id": "forest-floor",
    "name": "Forest floor",
    "category": "earthy",
    "description": "Deep woodland green, soft moss, and the warmth of fallen leaves.",
    "tags": [
      "green",
      "forest",
      "moss",
      "rust",
      "earth",
      "outdoors"
    ],
    "colors": [
      "#3D6655",
      "#9AAA82",
      "#B27B56",
      "#F0EBDC",
      "#233B31"
    ],
    "names": [
      "Woodland green",
      "Silver moss",
      "Copper leaf",
      "Birch cream",
      "Pine shadow"
    ],
    "image": "forest-floor.jpg"
  },
  {
    "id": "citrus-club",
    "name": "Citrus club",
    "category": "bold",
    "description": "Tangerine and lemon with a bright green twist. Made for a little joy.",
    "tags": [
      "orange",
      "yellow",
      "green",
      "citrus",
      "energetic",
      "food"
    ],
    "colors": [
      "#EE8D3D",
      "#F3CF61",
      "#7F9F67",
      "#FFF5DC",
      "#3C4936"
    ],
    "names": [
      "Tangerine zest",
      "Lemon sunshine",
      "Basil leaf",
      "Citrus cream",
      "Garden ink"
    ],
    "image": "citrus-club.jpg"
  },
  {
    "id": "electric-bloom",
    "name": "Electric bloom",
    "category": "bold",
    "description": "A vivid meeting of cobalt, peony pink, and lilac.",
    "tags": [
      "blue",
      "pink",
      "purple",
      "vivid",
      "creative",
      "playful"
    ],
    "colors": [
      "#4B58BB",
      "#EB8DAD",
      "#B7A1D3",
      "#F6F0F8",
      "#352C59"
    ],
    "names": [
      "Cobalt bloom",
      "Peony pink",
      "Orchid velvet",
      "Lilac frost",
      "Indigo ink"
    ],
    "image": "electric-bloom.jpg"
  },
  {
    "id": "cinema-afterglow",
    "name": "Cinema afterglow",
    "category": "bold",
    "description": "A cinematic trio of wine red, marigold, and bottle green.",
    "tags": [
      "red",
      "yellow",
      "green",
      "cinematic",
      "vintage",
      "contrast"
    ],
    "colors": [
      "#7A3038",
      "#D9A046",
      "#55735E",
      "#F2E4CF",
      "#302C2B"
    ],
    "names": [
      "Velvet wine",
      "Marigold light",
      "Bottle green",
      "Screen ivory",
      "Theater charcoal"
    ],
    "image": "cinema-afterglow.jpg"
  },
  {
    "id": "jade-and-pear",
    "name": "Jade & pear",
    "category": "traditional",
    "description": "Celadon green and pear white, paired with soft tea and jade tones.",
    "tags": [
      "green",
      "celadon",
      "jade",
      "tea",
      "chinese",
      "traditional",
      "calm"
    ],
    "colors": [
      "#6F9D91",
      "#B5C1B0",
      "#D7C5A1",
      "#F4EEE7",
      "#315345"
    ],
    "names": [
      "Celadon green",
      "Jade mist",
      "Pale tea gold",
      "Pear white",
      "Deep jade"
    ],
    "image": "jade-and-pear.jpg"
  },
  {
    "id": "snow-violet",
    "name": "Snow violet",
    "category": "traditional",
    "description": "A graceful violet and deep teal pairing inspired by traditional color cards.",
    "tags": [
      "purple",
      "teal",
      "violet",
      "chinese",
      "traditional",
      "elegant"
    ],
    "colors": [
      "#B0A4E3",
      "#426666",
      "#D9CEEB",
      "#F3F0E8",
      "#304A4A"
    ],
    "names": [
      "Snow violet",
      "Deep teal",
      "Orchid haze",
      "Rice paper",
      "Teal ink"
    ],
    "image": "snow-violet.jpg"
  },
  {
    "id": "cinnabar-and-silk",
    "name": "Cinnabar & silk",
    "category": "traditional",
    "description": "A confident red softened by blush silk and the warmth of antique gold.",
    "tags": [
      "red",
      "pink",
      "gold",
      "chinese",
      "traditional",
      "festive",
      "packaging"
    ],
    "colors": [
      "#A73836",
      "#E2A2AC",
      "#BA904E",
      "#F2EBD9",
      "#66363C"
    ],
    "names": [
      "Cinnabar red",
      "Blush silk",
      "Antique gold",
      "Warm white",
      "Honey burgundy"
    ],
    "image": "cinnabar-and-silk.jpg"
  },
  {
    "id": "bamboo-moon",
    "name": "Bamboo moon",
    "category": "traditional",
    "description": "Gentle bamboo green, moon gray, and a blue mountain on the horizon.",
    "tags": [
      "green",
      "blue",
      "gray",
      "bamboo",
      "chinese",
      "traditional",
      "serene"
    ],
    "colors": [
      "#98C3B2",
      "#455D8B",
      "#B7AE8F",
      "#F8F5EB",
      "#3F554A"
    ],
    "names": [
      "Bamboo jade",
      "Blue mountain",
      "Moon gray",
      "Jasmine white",
      "Duck green"
    ],
    "image": "bamboo-moon.jpg"
  },
  {
    "id": "ginger-and-indigo",
    "name": "Ginger & indigo",
    "category": "traditional",
    "description": "Golden ginger and mineral blue, balanced with pale porcelain.",
    "tags": [
      "yellow",
      "blue",
      "indigo",
      "ginger",
      "chinese",
      "traditional",
      "contrast"
    ],
    "colors": [
      "#FFC773",
      "#065279",
      "#97B2C8",
      "#F1EEE5",
      "#143A50"
    ],
    "names": [
      "Ginger yellow",
      "Mineral indigo",
      "Mountain blue",
      "Porcelain white",
      "Deep blue ink"
    ],
    "image": "ginger-and-indigo.jpg"
  },
  {
    "id": "silver-current",
    "name": "Silver current",
    "category": "serene",
    "description": "Periwinkle and muted cobalt soften an indigo palette with chalk white.",
    "tags": [
      "periwinkle",
      "indigo",
      "cobalt",
      "cool"
    ],
    "colors": [
      "#466DA3",
      "#8584A8",
      "#ABB6C2",
      "#182B4D",
      "#F3F2EA"
    ],
    "names": [
      "Muted cobalt",
      "Periwinkle glaze",
      "Silver slate",
      "Indigo ink",
      "Chalk white"
    ],
    "image": "silver-current.jpg"
  },
  {
    "id": "vermilion-passage",
    "name": "Vermilion passage",
    "category": "bold",
    "description": "Brick red gives mineral cobalt and dusty rose a warm focal point.",
    "tags": [
      "brick red",
      "cobalt",
      "dusty rose",
      "contrast"
    ],
    "colors": [
      "#AD493F",
      "#355587",
      "#AA7480",
      "#192743",
      "#E9D5AB"
    ],
    "names": [
      "Brick red",
      "Mineral cobalt",
      "Dusty rose",
      "Navy ink",
      "Champagne"
    ],
    "image": "vermilion-passage.jpg"
  },
  {
    "id": "tangerine-pool",
    "name": "Tangerine pool",
    "category": "bold",
    "description": "Burnt apricot adds warmth to seafoam and muted turquoise.",
    "tags": [
      "seafoam",
      "apricot",
      "turquoise",
      "teal"
    ],
    "colors": [
      "#CE8755",
      "#70A8A1",
      "#AED2C5",
      "#ECF3ED",
      "#2E5756"
    ],
    "names": [
      "Burnt apricot",
      "Muted turquoise",
      "Seafoam",
      "Mint white",
      "Deep teal"
    ],
    "image": "tangerine-pool.jpg"
  }
];
