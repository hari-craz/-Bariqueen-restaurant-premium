/* ==========================================================================
   Barbequeen — all editable content lives here.
   Change a price, a dish, a night or the hours here; every section reads it.

   Images: any dish / photo entry can take an `img` (large) and `imgSmall`
   (first paint) path, e.g. img: "assets/dish-xlb.webp". When no image is
   given, the site draws a matching illustration instead.
   Videos: put file paths in DATA.media.videos (full + phone versions).
   ========================================================================== */
window.DATA = {
  info: {
    name: "Barbequeen",
    tagline: "Chinese Kitchen & Cocktail Bar",
    address: "5/1C1, KPN Party Hall, Salem Main Rd, Thiruvalluvar Nagar, Krishnagiri, Devasamudiram, Tamil Nadu 635002",
    phone: "093608 66880",
    phoneIntl: "919360866880",
    website: "barbequeen.com",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Barbequeen+Restaurant+Salem+Main+Rd+Krishnagiri"
  },

  /* 0 = Sunday … 6 = Saturday. closed: true greys the day out in booking. */
  hours: [
    { day: 0, open: "12:00", close: "23:00" },
    { day: 1, open: "12:00", close: "23:00" },
    { day: 2, open: "12:00", close: "23:00" },
    { day: 3, open: "12:00", close: "23:00" },
    { day: 4, open: "12:00", close: "23:00" },
    { day: 5, open: "12:00", close: "23:00" },
    { day: 6, open: "12:00", close: "23:00" }
  ],
  lastSeating: 60, /* minutes before closing */

  ticker: [
    "Sunset tables open from 5:45 PM",
    "Private cabanas for celebrations",
    "Tea pairing menu now pouring",
    "Live wok station every evening",
    "Dim sum brunch · Saturday & Sunday"
  ],

  media: {
    /* e.g. kitchen: { full: "assets/kitchen-1080.mp4", phone: "assets/kitchen-540.mp4", poster: "assets/kitchen.webp" } */
    videos: { kitchen: null, fire: null, steam: null }
  },

  /* Set-your-own-table tabs */
  tabs: [
    { id: "start", label: "To start" },
    { id: "wok", label: "From the wok" },
    { id: "roast", label: "From the roast" },
    { id: "noodles", label: "Noodles & rice" },
    { id: "sweet", label: "Something sweet" }
  ],

  /* All dishes. `signature: n` puts it on the hero table (order 1–8).
     `chapter` places it in the menu book. */
  dishes: [
    { id: "xlb", name: "Truffle Xiao Long Bao", zh: "小笼包", cat: "start", chapter: "dimsum", price: 595, veg: false, signature: 1,
      desc: "Six soup dumplings, eighteen pleats each, a shaving of black truffle.", note: "Pork, black truffle, ginger vinegar",
      ingredients: ["ginger", "spring", "truffle", "garlic"] },
    { id: "wontons", name: "Red Oil Wontons", zh: "红油抄手", cat: "start", chapter: "dimsum", price: 475, veg: false, signature: 2,
      desc: "Silky pork wontons in Sichuan chilli oil and black vinegar, crushed peanuts.", note: "Pork & chive, Sichuan chilli oil",
      ingredients: ["chilli", "peppercorn", "garlic", "spring"] },
    { id: "kungpao", name: "Kung Pao Prawns", zh: "宫保虾", cat: "wok", chapter: "wok", price: 895, veg: false, signature: 3,
      desc: "Tiger prawns tossed at full flame with dried chillies, cashews and numbing Sichuan pepper.", note: "Tiger prawns, cashew, dried chilli",
      ingredients: ["chilli", "cashew", "peppercorn", "spring"] },
    { id: "greens", name: "Fire-tossed Pak Choi", zh: "清炒小白菜", cat: "wok", chapter: "wok", price: 395, veg: true, signature: 4,
      desc: "Baby pak choi with wok-charred edges, golden fried garlic and a few dried chillies.", note: "Charred edges, golden garlic",
      ingredients: ["garlic", "chilli", "bokchoy", "ginger"] },
    { id: "duck", name: "Cantonese Roast Duck", zh: "烧鸭", cat: "roast", chapter: "roast", price: 1295, veg: false, signature: 5,
      desc: "Mahogany lacquered skin, fanned and carved at the pass, with plum sauce and cucumber.", note: "Half duck, plum sauce, pancakes",
      ingredients: ["anise", "spring", "ginger", "lime"] },
    { id: "dandan", name: "Dan Dan Noodles", zh: "担担面", cat: "noodles", chapter: "noodles", price: 545, veg: false, signature: 6,
      desc: "Chilli-sesame sauce, crispy minced chicken, peanuts and bok choy. Mix it at the table.", note: "Chilli-sesame, crispy chicken",
      ingredients: ["chilli", "peppercorn", "bokchoy", "cashew"] },
    { id: "friedrice", name: "Prawn Wok Fried Rice", zh: "虾仁炒饭", cat: "noodles", chapter: "noodles", price: 595, veg: false, signature: 7,
      desc: "Smoky jasmine rice, egg and pink prawns, with a spoon of house XO sauce on top.", note: "Wok hei, house XO sauce",
      ingredients: ["spring", "chilli", "garlic", "lime"] },
    { id: "mango", name: "Mango Pomelo Sago", zh: "杨枝甘露", cat: "sweet", chapter: "noodles", price: 395, veg: true, signature: 8,
      desc: "Bright mango cream, sago pearls, mango cubes and pomelo. Cold, sweet, gone fast.", note: "Mango cream, sago, pomelo",
      ingredients: ["mango", "mint", "lime", "lychee"] },

    { id: "springrolls", name: "Crispy Spring Rolls", zh: "春卷", cat: "start", chapter: "dimsum", price: 345, veg: true,
      desc: "Golden rolls of cabbage, carrot and glass noodles with sweet chilli dip.", note: "Cabbage, glass noodle, sweet chilli" },
    { id: "hargow", name: "Crystal Prawn Har Gow", zh: "虾饺", cat: "start", chapter: "dimsum", price: 545, veg: false,
      desc: "Translucent crystal-skin dumplings filled with whole prawn and bamboo shoot.", note: "Wheat-starch skin, bamboo shoot" },
    { id: "potstickers", name: "Golden Pot Stickers", zh: "锅贴", cat: "start", chapter: "dimsum", price: 445, veg: false,
      desc: "Pan-crisped chicken dumplings on a lacy golden base, sesame soy dip.", note: "Pan-crisped, lacy base, sesame soy" },
    { id: "jade", name: "Jade Spinach Dumplings", zh: "翡翠饺", cat: "start", chapter: "dimsum", price: 425, veg: true,
      desc: "Spinach wrappers around water chestnut, shiitake and glass noodle.", note: "Water chestnut, shiitake, glass noodle" },
    { id: "mapo", name: "Mapo Tofu", zh: "麻婆豆腐", cat: "wok", chapter: "wok", price: 495, veg: true,
      desc: "Silken tofu in a fiery bean sauce with shiitake mince and Sichuan pepper.", note: "Silken tofu, doubanjiang, shiitake" },
    { id: "laziji", name: "Chongqing Chilli Chicken", zh: "辣子鸡", cat: "wok", chapter: "wok", price: 645, veg: false,
      desc: "Crisp chicken bites buried in a heap of dried chillies. Dig for treasure.", note: "Crisp chicken, heap of dried chilli" },
    { id: "charsiu", name: "Honey Char Siu", zh: "叉烧", cat: "roast", chapter: "roast", price: 795, veg: false,
      desc: "Pork shoulder lacquered in honey and five spice, charred at the edges.", note: "Honey glaze, five spice" },
    { id: "roastchicken", name: "Soy Roast Chicken", zh: "豉油鸡", cat: "roast", chapter: "roast", price: 695, veg: false,
      desc: "Half chicken poached in master stock, then roasted until the skin crackles.", note: "Master stock, ginger scallion oil" },
    { id: "biang", name: "Hand-pulled Biang Biang", zh: "油泼面", cat: "noodles", chapter: "noodles", price: 495, veg: true,
      desc: "Wide belt noodles pulled to order, splashed with smoking chilli oil.", note: "Pulled to order, hot oil splash" },
    { id: "rice", name: "Garlic Jasmine Rice", zh: "蒜香饭", cat: "noodles", chapter: "noodles", price: 245, veg: true,
      desc: "Jasmine rice tossed with golden garlic and spring onion.", note: "Golden garlic, spring onion" },
    { id: "tangyuan", name: "Black Sesame Tang Yuan", zh: "汤圆", cat: "sweet", chapter: "noodles", price: 345, veg: true,
      desc: "Soft glutinous rice balls with molten black sesame, in warm ginger syrup.", note: "Molten sesame, ginger syrup" },
    { id: "pudding", name: "Lychee Rose Pudding", zh: "荔枝布丁", cat: "sweet", chapter: "noodles", price: 325, veg: true,
      desc: "Wobbly rose milk pudding with fresh lychee and a little mint.", note: "Rose milk, fresh lychee" }
  ],

  combos: [
    { tag: "Chef's pick", cat: "Steamer", name: "Dim Sum Party Box", sub: "4 baskets · 2 teas · for 2", rating: 4.9, reviews: "3.8K", old: 2180, price: 1690, art: "xlb", scene: "steam" },
    { tag: "Signature", cat: "Roast", name: "Roast Duck Feast", sub: "Half duck · fried rice · 2 cocktails", rating: 4.9, reviews: "2.1K", old: 3450, price: 2750, art: "duck", scene: "warm" },
    { tag: "Date night", cat: "Wok", name: "Wok & Spritz for Two", sub: "2 wok mains · noodles · 2 spritz", rating: 4.8, reviews: "1.6K", old: 2690, price: 2190, art: "kungpao", scene: "fire" },
    { tag: "Group", cat: "Sharing", name: "Sunset Table for Six", sub: "Hotpot · 6 mains · pitcher", rating: 5.0, reviews: "940", old: 8900, price: 6990, art: "dandan", scene: "sunset" }
  ],

  strips: [
    { name: "Roast Duck", art: "duck", scene: "warm" },
    { name: "Dim Sum", art: "xlb", scene: "steam" },
    { name: "Wok Station", art: "fire", scene: "fire" },
    { name: "Hand-pulled", art: "biang", scene: "warm" },
    { name: "Oolong Service", art: "tea", scene: "teal" },
    { name: "Sichuan Pantry", art: "laziji", scene: "fire" },
    { name: "Dumpling Bar", art: "hargow", scene: "steam" },
    { name: "The Bar", art: "cocktail:martini:#f0a020", scene: "bar" },
    { name: "Long Tables", art: "tables", scene: "warm" }
  ],

  cocktails: [
    { name: "Neon Sour", glass: "wine", color: "#e8452c", bg: "#4a0a1a", note: "Gin, blood orange, egg-white foam", price: 595 },
    { name: "Jasmine Negroni", glass: "rocks", color: "#c2410c", bg: "#3b1408", note: "Jasmine-infused gin, Campari, vermouth", price: 645 },
    { name: "Oolong Fashioned", glass: "rocks", color: "#b45309", bg: "#2a160a", note: "Bourbon, roasted oolong, orange", price: 695 },
    { name: "Yuzu Sunset", glass: "coupe", color: "#f59e0b", bg: "#4a1d0a", note: "Tequila, yuzu, chilli salt rim", price: 625 },
    { name: "Lychee Spritz", glass: "wine", color: "#f9a8d4", bg: "#3a0f2a", note: "Lychee, prosecco, rose water", price: 575 },
    { name: "Sichuan Rita", glass: "coupe", color: "#dc2626", bg: "#450a0a", note: "Blood orange, chilli salt rim, fire", price: 645 },
    { name: "Plum Highball", glass: "highball", color: "#9d174d", bg: "#2b0a1f", note: "Japanese whisky, umeshu, soda", price: 615 },
    { name: "Pandan Martini", glass: "martini", color: "#a3d977", bg: "#0f2a1a", note: "Vodka, pandan, coconut, lime", price: 655 }
  ],

  offers: [
    { kicker: "Hand-folded", title: "Dim Sum", title2: "Brunch Feast", when: "Saturday & Sunday", badge: ["Up to", "30%", "off"], side: "24/7", sideNote: "Home delivery", cta: "Order now", art: "xlb" },
    { kicker: "Golden hour", title: "Happy", title2: "Hour 1+1", when: "Daily · 5 to 8 PM", badge: ["Every", "1+1", "cocktail"], side: "5–8", sideNote: "At the bar", cta: "Book the bar", art: "cocktail:coupe:#f59e0b" },
    { kicker: "Slow sundays", title: "Tea", title2: "Pairing Menu", when: "Six courses · six teas", badge: ["Only", "₹2,450", "per guest"], side: "6", sideNote: "Courses", cta: "Reserve", art: "tea" }
  ],

  book: {
    welcome: "Wok hei is the smoky breath a seasoned wok gives food only at full fire. Everything on these pages is cooked for it: fast, hot, and to order.",
    chapters: [
      { id: "dimsum", name: "Dim Sum", zh: "点心", seal: "点", tagline: "Folded by hand every morning, steamed to order", art: "xlb", scene: "steam" },
      { id: "wok", name: "From the Wok", zh: "镬炒", seal: "镬", tagline: "Full flame, thirty seconds, no second chances", art: "kungpao", scene: "fire" },
      { id: "roast", name: "Roast", zh: "烧味", seal: "烧", tagline: "Hung, glazed and roasted the Cantonese way", art: "duck", scene: "warm" },
      { id: "noodles", name: "Noodles & Rice", zh: "面饭", seal: "面", tagline: "Pulled, tossed and finished with something sweet", art: "dandan", scene: "warm" },
      { id: "bar", name: "Bar & Tea", zh: "茶酒", seal: "酒", tagline: "Cocktails with a Chinese pantry, teas poured gongfu-style", art: "cocktail:coupe:#f59e0b", scene: "bar" },
      { id: "tasting", name: "Tasting", zh: "品尝", seal: "品", tagline: "Seven courses chosen by the kitchen · ₹2,950 per guest", art: "duck", scene: "warm" }
    ],
    teas: [
      { name: "Da Hong Pao", zh: "大红袍", note: "Roasted rock oolong, gongfu pour", price: 345, veg: true },
      { name: "Silver Needle", zh: "白毫银针", note: "Delicate white tea buds", price: 395, veg: true }
    ],
    tasting: [
      { name: "Truffle Xiao Long Bao", note: "To open", veg: false },
      { name: "Crystal Prawn Har Gow", note: "Steam", veg: false },
      { name: "Red Oil Wontons", note: "Heat", veg: false },
      { name: "Kung Pao Prawns", note: "Fire", veg: false },
      { name: "Cantonese Roast Duck", note: "Roast", veg: false },
      { name: "Dan Dan Noodles", note: "Pull", veg: false },
      { name: "Mango Pomelo Sago", note: "Sweet", veg: true }
    ]
  },

  nights: [
    { day: "Sunday", name: "Sunset Sessions", cat: "Live", desc: "Deep house as the sun drops into the sea. Spritz on tap from 5:45.", scene: "sunset", art: "cocktail:wine:#f97316" },
    { day: "Wednesday", name: "Ladies Night", cat: "Midweek", desc: "Two cocktails on the house for every lady, all night long.", scene: "pink", art: "cocktail:coupe:#f9a8d4" },
    { day: "Friday", name: "Neon Fridays", cat: "Party", desc: "UV lights, neon sours and a DJ who doesn't take requests.", scene: "neon", art: "cocktail:highball:#a855f7" },
    { day: "Saturday", name: "Live Sets", cat: "Music", desc: "A band on the deck, dim sum till late, sea breeze included.", scene: "bar", art: "cocktail:rocks:#f59e0b" },
    { day: "The Lounge", name: "Red Room", cat: "Lounge", desc: "Low lights, deep sofas and the whisky list after 9.", scene: "red", art: "cocktail:rocks:#b45309" },
    { day: "Signature", name: "Sichuan Rita", cat: "Signature", desc: "Blood orange, chilli salt rim, a sprig of fire.", scene: "fire", art: "cocktail:coupe:#dc2626" },
    { day: "Weekends", name: "Late Night", cat: "Weekends", desc: "Kitchen open till the last seating. Noodles taste better at 11.", scene: "warm", art: "dandan" }
  ],

  booking: {
    daysAhead: 14,
    slotMinutes: 30,
    zones: [
      { id: "bar", name: "Bar counter", note: "Watch the shakers", scene: "bar", art: "cocktail:martini:#f0a020" },
      { id: "terrace", name: "Terrace", note: "Open air, sea view", scene: "sunset", art: "tables" },
      { id: "lounge", name: "Lounge", note: "Sofas, low light", scene: "red", art: "cocktail:rocks:#b45309" },
      { id: "deck", name: "Sunset deck", note: "Best at 6 PM", scene: "sunset", art: "cocktail:wine:#f97316" }
    ]
  }
};
