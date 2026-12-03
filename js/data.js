/* ==========================================================================
   Barbequeen — all editable content lives here.
   Change a dish, a photo, a price or the hours here; every section reads it.

   Photos: `img` is the large photo, `imgSmall` loads first. Paths are
   relative to the site root (assets/dishes/…).
   Prices: leave `price` out (or null) to hide it. Add a number to show it,
   and the pre-order ticket will start adding totals.
   ========================================================================== */
window.DATA = {
  info: {
    name: "Barbequeen",
    tagline: "Indian Grill, BBQ, Biryani & Mandi",
    city: "Salem",
    address: "5/1C1, KPN Party Hall, Salem Main Rd, Thiruvalluvar Nagar, Krishnagiri, Devasamudiram, Tamil Nadu 635002",
    phone: "093608 66880",
    phoneIntl: "919360866880",
    website: "barbequeen.com",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Barbequeen+Restaurant+Salem+Main+Rd"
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
    "Mandi varieties now launching",
    "Family bucket briyani for 4–5",
    "Party halls for birthdays & events",
    "Outdoor catering for every occasion",
    "Dine-in · takeaway · delivery"
  ],

  media: {
    /* e.g. kitchen: { full: "assets/kitchen-1080.mp4", phone: "assets/kitchen-540.mp4", poster: "assets/dishes/bbqfeast.jpg" } */
    videos: { kitchen: null, fire: null, steam: null },
    photos: {
      kitchen: "assets/dishes/bbqfeast.jpg",
      fire: "assets/dishes/bbqfeast.jpg",
      steam: "assets/dishes/biryani.jpg",
      restaurant: "assets/dishes/restaurant.jpg"
    }
  },

  /* Set-your-own-table tabs */
  tabs: [
    { id: "grill", label: "Grill & BBQ" },
    { id: "biryani", label: "Biryani & Mandi" },
    { id: "curry", label: "Curries & more" },
    { id: "chinese", label: "Chinese" }
  ],

  /* Dishes with photos. `signature: n` puts it on the hero table (1–8).
     `ingredients` are the loose garnishes that fly out when it's opened. */
  dishes: [
    { id: "grillchicken", name: "Double Marinated Grill Chicken", cat: "grill", veg: false, signature: 1,
      img: "assets/dishes/grillchicken.jpg", imgSmall: "assets/dishes/grillchicken-s.jpg",
      desc: "Marinated twice in our secret spice blend, then grilled over live charcoal. Juicy, smoky, a must-try.",
      ingredients: ["chilli", "lime", "mint", "garlic"] },
    { id: "bbqfeast", name: "BBQ Platter", cat: "grill", veg: false, signature: 2,
      img: "assets/dishes/bbqfeast.jpg", imgSmall: "assets/dishes/bbqfeast-s.jpg",
      desc: "Smoky wings, drumsticks and grill chicken skewers on the brass grill, with assorted sauces.",
      ingredients: ["chilli", "garlic", "lime", "peppercorn"] },
    { id: "biryani", name: "Chicken Dum Briyani", cat: "biryani", veg: false, signature: 3,
      img: "assets/dishes/biryani.jpg", imgSmall: "assets/dishes/biryani-s.jpg",
      desc: "Aromatic basmati and tender chicken, sealed and slow-cooked dum style. Served with raitha and egg.",
      ingredients: ["anise", "mint", "chilli", "ginger"] },
    { id: "mandi", name: "Chicken Mandi", cat: "biryani", veg: false, signature: 4,
      img: "assets/dishes/slide-mandi.jpg", imgSmall: "assets/dishes/mandi-s.jpg",
      desc: "Arabian mandi rice, saffron-spiced, under a whole roasted chicken. Now launching at Barbequeen.",
      ingredients: ["anise", "lime", "chilli", "garlic"] },
    { id: "bucket", name: "Family Bucket Briyani", cat: "biryani", veg: false, signature: 5,
      img: "assets/dishes/bucket.jpg", imgSmall: "assets/dishes/bucket-s.jpg",
      desc: "A feast for 4–5: a full bucket of briyani with eggs, raitha and gravy on the side.",
      ingredients: ["anise", "mint", "ginger", "chilli"] },
    { id: "muttonchukka", name: "Mutton Chukka", cat: "curry", veg: false, signature: 6,
      img: "assets/dishes/muttonchukka.jpg", imgSmall: "assets/dishes/muttonchukka-s.jpg",
      desc: "Tender mutton tossed dry with pepper, curry leaves and roasted spices.",
      ingredients: ["peppercorn", "chilli", "garlic", "ginger"] },
    { id: "fish", name: "Whole Grilled Fish", cat: "grill", veg: false, signature: 7,
      img: "assets/dishes/fish.jpg", imgSmall: "assets/dishes/fish-s.jpg",
      desc: "A whole fish scored, spiced and grilled until the edges crisp. Lemon and onions on the side.",
      ingredients: ["lime", "chilli", "garlic", "mint"] },
    { id: "chicken65", name: "Chicken 65", cat: "chinese", veg: false, signature: 8,
      img: "assets/dishes/chicken65.jpg", imgSmall: "assets/dishes/chicken65-s.jpg",
      desc: "Crisp, fiery chicken bites fried golden. The starter every table orders twice.",
      ingredients: ["chilli", "garlic", "ginger", "lime"] },

    { id: "tandoori", name: "Tandoori Chicken", cat: "grill", veg: false,
      img: "assets/dishes/tandoori.webp",
      desc: "Half or full, marinated in yoghurt and spices and roasted in the clay oven." },
    { id: "bbqbox", name: "BBQ Platter Combo", cat: "grill", veg: false,
      img: "assets/dishes/bbqbox.jpg",
      desc: "Kebabs, tikka and grilled chicken in one platter, with three dips." },
    { id: "shawarma", name: "Arabian Shawarma Platter", cat: "grill", veg: false,
      img: "assets/dishes/shawarma.jpg", imgSmall: "assets/dishes/shawarma-s.jpg",
      desc: "Shawarma rolls with pickled chillies, fresh salad and garlic sauce dip." },
    { id: "muttonbiryani", name: "Special Mutton Briyani", cat: "biryani", veg: false,
      img: "assets/dishes/muttonbiryani.jpg", imgSmall: "assets/dishes/muttonbiryani-s.jpg",
      desc: "Mutton and basmati layered with traditional spices, with raitha, egg and gravy." },
    { id: "chickencurry", name: "Kadai Chicken", cat: "curry", veg: false,
      img: "assets/dishes/chickencurry.jpg", imgSmall: "assets/dishes/chickencurry-s.jpg",
      desc: "Chicken in a rich, spicy kadai gravy. Best with butter naan." },
    { id: "kadaichicken", name: "Butter Chicken Boneless", cat: "curry", veg: false,
      img: "assets/dishes/kadaichicken.jpg", imgSmall: "assets/dishes/kadaichicken-s.jpg",
      desc: "Boneless chicken in a creamy, mildly spiced tomato and butter gravy." },
    { id: "eggpodimas", name: "Egg Podimas Gravy", cat: "curry", veg: false,
      img: "assets/dishes/eggpodimas.jpg", imgSmall: "assets/dishes/eggpodimas-s.jpg",
      desc: "Scrambled egg cooked down in a spiced onion-tomato gravy." },
    { id: "omelette", name: "Special Masala Omelette", cat: "curry", veg: false,
      img: "assets/dishes/omelette.jpg", imgSmall: "assets/dishes/omelette-s.jpg",
      desc: "A big, fluffy omelette loaded with onion, chilli, tomato and herbs." },
    { id: "chillichicken", name: "Chilli Chicken Dry", cat: "chinese", veg: false,
      img: "assets/dishes/chillichicken.jpg", imgSmall: "assets/dishes/chillichicken-s.jpg",
      desc: "Indo-Chinese chicken tossed with onion, capsicum and green chilli." },
    { id: "honeychicken", name: "Crispy Honey Chicken", cat: "chinese", veg: false,
      img: "assets/dishes/honeychicken.jpg", imgSmall: "assets/dishes/honeychicken-s.jpg",
      desc: "Crisp chicken glazed sticky-sweet with honey, chilli and sesame." },
    { id: "friedrice", name: "Veg Fried Rice", cat: "chinese", veg: true,
      img: "assets/dishes/friedrice.jpg", imgSmall: "assets/dishes/friedrice-s.jpg",
      desc: "Wok-tossed rice with carrot, beans, peas and spring onion. Schezwan dip on the side." }
  ],

  /* Kitchen section cards */
  combos: [
    { tag: "Family favourite", cat: "Serves 4–5", name: "Family Bucket Briyani", sub: "Briyani bucket · eggs · raitha · gravy", img: "assets/dishes/bucket-s.jpg" },
    { tag: "From the grill", cat: "Sharing", name: "BBQ Platter Combo", sub: "Wings · drumsticks · skewers · sauces", img: "assets/dishes/bbqfeast-s.jpg" },
    { tag: "New", cat: "Arabian", name: "Mandi Platter", sub: "Chicken or mutton · mandi rice", img: "assets/dishes/slide-mandi.jpg" },
    { tag: "Seafood", cat: "Grill", name: "Whole Grilled Fish", sub: "Spiced, charred, served with lemon", img: "assets/dishes/fish-s.jpg" }
  ],

  strips: [
    { name: "Charcoal Grill", img: "assets/dishes/bbqfeast.jpg" },
    { name: "Dum Briyani", img: "assets/dishes/biryani.jpg" },
    { name: "Mandi", img: "assets/dishes/slide-mandi.jpg" },
    { name: "Tandoor", img: "assets/dishes/tandoori.webp" },
    { name: "Seafood", img: "assets/dishes/slide-fish.jpg" },
    { name: "Indo-Chinese", img: "assets/dishes/honeychicken.jpg" },
    { name: "Family Buckets", img: "assets/dishes/slide-bucket.jpg" },
    { name: "Curries", img: "assets/dishes/chickencurry.jpg" },
    { name: "Our Restaurant", img: "assets/dishes/restaurant.jpg" }
  ],

  /* Signature reel (scroll-driven cards) */
  reel: [
    { name: "Grill Chicken", note: "Double marinated, live charcoal", img: "assets/dishes/grillchicken-s.jpg" },
    { name: "Dum Briyani", note: "Basmati, slow-sealed, aromatic", img: "assets/dishes/biryani-s.jpg" },
    { name: "Chicken Mandi", note: "Arabian rice, saffron spice", img: "assets/dishes/slide-mandi.jpg" },
    { name: "BBQ Platter", note: "Wings, drumsticks, skewers", img: "assets/dishes/bbqfeast-s.jpg" },
    { name: "Mutton Chukka", note: "Pepper-dry, curry leaves", img: "assets/dishes/muttonchukka-s.jpg" },
    { name: "Grilled Fish", note: "Whole fish, charred edges", img: "assets/dishes/fish-s.jpg" },
    { name: "Chicken 65", note: "Crisp, fiery, golden", img: "assets/dishes/chicken65-s.jpg" },
    { name: "Honey Chicken", note: "Sticky, sweet, a little heat", img: "assets/dishes/honeychicken-s.jpg" }
  ],

  offers: [
    { kicker: "Now launching", title: "Mandi", title2: "Varieties", when: "Chicken · mutton · Arabian rice", badge: ["Brand", "New", "launch"], side: "25+", sideNote: "Years of grill", cta: "Call to order", img: "assets/dishes/slide-mandi.jpg" },
    { kicker: "Feeds the family", title: "Family", title2: "Bucket Briyani", when: "Eggs & raitha included", badge: ["For", "4–5", "guests"], side: "Dine-in", sideNote: "or takeaway", cta: "Call to order", img: "assets/dishes/bucket.jpg" },
    { kicker: "Parties & events", title: "Party", title2: "Halls & Catering", when: "Birthdays · get-togethers · functions", badge: ["Over", "650", "events"], side: "650+", sideNote: "Outdoor catering", cta: "Call to book", img: "assets/dishes/bbqfeast.jpg" }
  ],

  book: {
    welcome: "An expert in grill, barbeque, tandoori, Indian and Chinese cooking, Barbequeen is the place for family and friends who want honest food and a warm welcome.",
    chapters: [
      { id: "grill", name: "Grill & BBQ", seal: "G", tagline: "Slow-cooked over live charcoal and in the clay oven", img: "assets/dishes/bbqfeast.jpg",
        items: [["Double Marinated Grill Chicken", "Signature spice rub, charcoal grilled"], ["Tandoori Chicken (Half / Full)", "Clay oven roasted"], ["Tangdi Kabab", "Drumsticks, yoghurt marinade"], ["Reshmi Kabab", "Creamy, mild, melt-in-the-mouth"], ["BBQ Platter Combo", "Wings, drumsticks, skewers, sauces"], ["Al Faham Chicken", "Arabian-spiced grill"], ["Shawarma Platter", "With garlic sauce dip"]] },
      { id: "biryani", name: "Biryani & Mandi", seal: "B", tagline: "Basmati, traditional spices and a long, slow dum", img: "assets/dishes/biryani.jpg",
        items: [["Chicken Dum Briyani", "With raitha and egg"], ["Special Mutton Briyani", "Tender mutton, aromatic rice"], ["Family Bucket Briyani", "For 4–5, eggs & raitha included"], ["Chicken Mandi", "Saffron-spiced Arabian rice"], ["Mutton Mandi Platter", "For sharing"], ["Special Arabian Mandi Rice", "Fragrant, mildly spiced"]] },
      { id: "curry", name: "Curries & Gravy", seal: "C", tagline: "Rich gravies for naan, parotta and rice", img: "assets/dishes/chickencurry.jpg",
        items: [["Butter Chicken Boneless", "Creamy tomato-butter gravy"], ["Chicken Tikka Masala", "Smoky tikka in masala"], ["Kadai Chicken", "Capsicum, onion, kadai spice"], ["Mutton Chukka", "Pepper-dry, curry leaves"], ["Mutton Rogan Josh", "Kashmiri chilli gravy"], ["Pepper Mutton Gravy", "Black pepper heat"], ["Prawn Masala Gravy", "Coastal-style"]] },
      { id: "chinese", name: "Chinese", seal: "W", tagline: "Indo-Chinese favourites from a hot wok", img: "assets/dishes/honeychicken.jpg",
        items: [["Chicken 65", "Crisp and fiery"], ["Chilli Chicken Dry", "Onion, capsicum, green chilli"], ["Chicken Manchurian", "Dry or gravy"], ["Crispy Honey Chicken", "Sticky, sweet, a little heat"], ["Schezwan Chicken", "Bold and spicy"], ["Chicken Fried Rice", "Wok-tossed"], ["Mixed Hakka Noodles", "Chicken, egg and veg"]] },
      { id: "south", name: "South Indian", seal: "S", tagline: "Kothu, dosa and egg dishes, served piping hot", img: "assets/dishes/eggpodimas.jpg",
        items: [["Chicken Kothu Parotta", "With salna"], ["Egg Kothu Parotta", "Chopped and spiced"], ["Ghee Roast Dosa", "Crisp and golden"], ["Chicken Kari Dosa", "Loaded with chicken masala"], ["Egg Masala Dosa", "Egg and onion masala"], ["Egg Podimas", "Spiced scrambled egg"], ["Special Masala Omelette", "Onion, chilli, herbs"]] },
      { id: "veg", name: "Breads, Veg & Soups", seal: "V", tagline: "Fresh breads, vegetable dishes and warming soups", img: "assets/dishes/friedrice.jpg",
        items: [["Butter / Garlic Naan", "Fresh from the tandoor", true], ["Tandoori Roti", "Whole wheat", true], ["Paneer Butter Masala", "Rich and creamy", true], ["Gobi 65", "Crisp cauliflower", true], ["Dal Tadka", "Tempered yellow lentils", true], ["Sweet Corn Soup", "Veg or chicken", true], ["Hot & Sour Soup", "Spicy and tangy", true]] }
    ]
  },

  /* "Every occasion" cards */
  nights: [
    { day: "Every day", name: "Family Dinners", cat: "Dine-in", desc: "Big tables, bigger platters. Bring the whole family; we'll keep the briyani coming.", img: "assets/dishes/restaurant.jpg" },
    { day: "Party hall", name: "Birthdays", cat: "Events", desc: "Party halls for birthdays and get-togethers, with a menu planned around your guests.", img: "assets/dishes/bbqfeast-s.jpg" },
    { day: "650+ events", name: "Outdoor Catering", cat: "Catering", desc: "Grill, briyani and mandi at your venue, for functions of every size.", img: "assets/dishes/slide-bucket.jpg" },
    { day: "Weekends", name: "Mandi Night", cat: "Sharing", desc: "One big platter, one table, everyone digs in. Chicken or mutton.", img: "assets/dishes/slide-mandi.jpg" },
    { day: "Anytime", name: "Takeaway", cat: "Delivery", desc: "Call ahead and pick up hot, or order for delivery to your door.", img: "assets/dishes/bucket-s.jpg" },
    { day: "Seafood", name: "Fish Fridays", cat: "Grill", desc: "Whole grilled fish and prawn masala, fresh from the coast.", img: "assets/dishes/slide-fish.jpg" }
  ],

  booking: {
    daysAhead: 14,
    slotMinutes: 30,
    slides: ["assets/dishes/restaurant.jpg", "assets/dishes/slide-mandi.jpg", "assets/dishes/slide-fish.jpg", "assets/dishes/slide-bucket.jpg"],
    zones: [
      { id: "family", name: "Family table", note: "4–8 guests", img: "assets/dishes/bucket-s.jpg", slide: 3 },
      { id: "couple", name: "Table for two", note: "Quiet corner", img: "assets/dishes/grillchicken-s.jpg", slide: 0 },
      { id: "group", name: "Large group", note: "10+ guests", img: "assets/dishes/bbqfeast-s.jpg", slide: 1 },
      { id: "party", name: "Party hall", note: "Birthdays & events", img: "assets/dishes/restaurant.jpg", slide: 0 }
    ]
  }
};
