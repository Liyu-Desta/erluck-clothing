// All shop content lives here, so it can be changed without touching the design.

// The address of the real shop. When it is filled in, the copy on GitHub Pages becomes a portfolio demo that takes
// no orders and sends clients to this address. Empty = every copy is a normal shop.
export const SHOP_URL = 'https://erluck.web.app/';

export const CONTACT = {
  // ERLuck's public contact details. Empty = not shown.
  whatsapp: '', // international format, digits only, e.g. 2519XXXXXXXX
  telegram: 'SOLERSI', // username without @
  phone: '+251 93 412 8710', // e.g. +251 9XX XXX XXX
  instagram: 'solomonersame',
  location: { en: 'Addis Ababa, Ethiopia', am: 'አዲስ አበባ፣ ኢትዮጵያ' },
  hours: null, // e.g. { en: 'Mon – Sat, 9:00 – 18:00', am: '...' }
};

// Countries for the client's phone number: [country, code, fewest digits, most digits] without the code.
// Ethiopia is first, so it is the default.
export const COUNTRIES = [
  ['ET', '251', 9, 10],
  ['US', '1', 10, 10], ['CA', '1', 10, 10], ['GB', '44', 9, 11], ['DE', '49', 6, 13], ['SE', '46', 7, 11], ['NO', '47', 8, 8],
  ['IT', '39', 6, 12], ['NL', '31', 9, 10], ['FR', '33', 9, 10], ['CH', '41', 9, 10],
  ['AE', '971', 8, 10], ['SA', '966', 8, 10], ['QA', '974', 7, 8], ['KW', '965', 7, 8], ['BH', '973', 8, 8], ['LB', '961', 7, 8], ['IL', '972', 8, 10],
  ['KE', '254', 9, 10], ['DJ', '253', 8, 8], ['ER', '291', 7, 8], ['SO', '252', 7, 10], ['SD', '249', 9, 10], ['SS', '211', 9, 10],
  ['UG', '256', 9, 10], ['ZA', '27', 9, 10], ['AU', '61', 9, 10],
  ['other', '', 8, 15], // any other country: the client writes the code too
];

export const CATEGORIES = ['cultural', 'dresses', 'family', 'suits', 'shirts', 'trousers', 'kids', 'holiday', 'christmas'];

// Holiday discounts. Each one appears and disappears by itself. All dates are days in Addis Ababa, year-month-day.
//   percent     the discount. {percent} in the title is replaced by this number.
//   categories  which outfits get the discount (see CATEGORIES above).
//   starts      the first day. No starts = it runs from now.
//   orderBy     the last day to order and still get the outfit before the holiday. No orderBy = no such line.
//   ends        the last day.
// Next year: change the dates. Genna and Epiphany can move by one day, and Easter moves every year.
export const OFFERS = [
  {
    id: 'genna',
    percent: 20,
    categories: ['christmas'],
    ends: '2027-01-07',
    title: { en: 'Christmas looks — {percent}% off', am: 'የገና አልባሳት — {percent}% ቅናሽ' },
    text: {
      en: 'Choose your Christmas look and we will make it to your measurements. Order before Genna on 7 January.',
      am: 'የገና ልብስዎን ይምረጡ፤ በልክዎ እንሰፋዋለን። ከገና በፊት ይዘዙ።',
    },
  },
  {
    id: 'timket',
    percent: 10,
    categories: ['cultural', 'holiday'],
    starts: '2027-01-08',
    orderBy: '2027-01-12',
    ends: '2027-01-19',
    title: { en: 'Epiphany (Timket) — {percent}% off', am: 'የጥምቀት በዓል — {percent}% ቅናሽ' },
    text: {
      en: 'Celebrate Timket in Habesha clothes made to your measurements.',
      am: 'ጥምቀትን በልክዎ በተሰፋ የሀበሻ ልብስ ያክብሩ።',
    },
  },
  {
    id: 'fasika',
    percent: 20,
    categories: ['cultural', 'holiday'],
    starts: '2027-04-05',
    orderBy: '2027-04-25',
    ends: '2027-05-02',
    title: { en: 'Easter (Fasika) — {percent}% off', am: 'የፋሲካ በዓል — {percent}% ቅናሽ' },
    text: {
      en: 'Celebrate Fasika in Habesha clothes made to your measurements.',
      am: 'ፋሲካን በልክዎ በተሰፋ የሀበሻ ልብስ ያክብሩ።',
    },
  },
];

// EXAMPLE list of fabrics available in Ethiopia. ERLuck should confirm which ones she offers.
export const FABRICS = [
  { id: 'shemma', swatch: '#f4efe4', name: { en: 'Hand-woven cotton (Shemma)', am: 'ሸማ (በእጅ የተሸመነ ጥጥ)' },
    text: { en: 'Soft, breathable cotton woven by Ethiopian weavers. The classic choice for Habesha dresses.', am: 'በኢትዮጵያውያን ሸማኔዎች የተሸመነ ለስላሳ ጥጥ። ለሀበሻ ቀሚስ ተመራጭ።' } },
  { id: 'chiffon', swatch: '#f3dcd6', name: { en: 'Chiffon', am: 'ሺፎን' },
    text: { en: 'Light and flowing. Beautiful for evening and event dresses.', am: 'ቀላል እና የሚንሳፈፍ። ለምሽት እና ለዝግጅት ቀሚስ ያምራል።' } },
  { id: 'satin', swatch: '#e9d3b4', name: { en: 'Silk & satin', am: 'ሐር እና ሳቲን' },
    text: { en: 'A soft shine for weddings and special nights.', am: 'ለሰርግ እና ለልዩ ምሽቶች የሚያንጸባርቅ።' } },
  { id: 'linen', swatch: '#e4dccb', name: { en: 'Linen', am: 'ሊነን' },
    text: { en: 'Cool and natural. Ideal for shirts and summer trousers.', am: 'ቀዝቃዛ እና ተፈጥሯዊ። ለሸሚዝ እና ለበጋ ሱሪ ምቹ።' } },
  { id: 'cotton', swatch: '#dfe6e1', name: { en: 'Cotton', am: 'ጥጥ' },
    text: { en: 'Easy to wear every day, and gentle on children’s skin.', am: 'ለዕለት ተዕለት ምቹ፣ ለልጆች ቆዳ ለስላሳ።' } },
  { id: 'lace', swatch: '#f6f1ec', name: { en: 'Lace', am: 'ዳንቴል' },
    text: { en: 'Delicate detail for bridal and celebration wear.', am: 'ለሙሽራ እና ለበዓል ልብስ ውብ ዝርዝር።' } },
  { id: 'wool', swatch: '#3e4250', name: { en: 'Wool suiting', am: 'የሱፍ ጨርቅ' },
    text: { en: 'Holds its shape. The best choice for suits.', am: 'ቅርጹን የሚጠብቅ። ለሱፍ ልብስ ምርጥ።' } },
  { id: 'gabardine', swatch: '#b9a58a', name: { en: 'Gabardine', am: 'ጋባርዲን' },
    text: { en: 'Strong and smooth. Great for trousers and jackets.', am: 'ጠንካራ እና ልስልስ። ለሱሪ እና ለጃኬት ተስማሚ።' } },
];

// Tibeb (woven border) colour sets the client can choose from.
export const TRIMS = [
  { id: 'greengold', colours: ['#2f6b4f', '#c9a24a', '#8b2335'], name: { en: 'Green & gold', am: 'አረንጓዴ እና ወርቃማ' } },
  { id: 'rose', colours: ['#e7b8b0', '#b2606a', '#f8efe9'], name: { en: 'Rose', am: 'ሮዝ' } },
  { id: 'gold', colours: ['#7a5a2a', '#d3b06a', '#f3e3bd'], name: { en: 'Gold', am: 'ወርቃማ' } },
  { id: 'red', colours: ['#a3242f', '#f3e3bd', '#24584a'], name: { en: 'Red', am: 'ቀይ' } },
  { id: 'blue', colours: ['#2c4a7a', '#d3b06a', '#fbf7ef'], name: { en: 'Blue & gold', am: 'ሰማያዊ እና ወርቃማ' } },
  { id: 'mint', colours: ['#7fbfa8', '#ffffff', '#3f8a72'], name: { en: 'Mint', am: 'ሚንት' } },
  { id: 'silver', colours: ['#8a8f98', '#e6e8eb', '#3b3c42'], name: { en: 'Silver', am: 'ብር' } },
  { id: 'teal', colours: ['#146b70', '#d3b06a', '#b3202c'], name: { en: 'Teal, gold & red', am: 'ቱርኩዊዝ፣ ወርቃማ እና ቀይ' } },
  { id: 'blackgold', colours: ['#1f1a1a', '#c9a24a', '#f3e3bd'], name: { en: 'Black & gold', am: 'ጥቁር እና ወርቃማ' } },
  { id: 'bright', colours: ['#4b2a86', '#e0a21b', '#d3267a'], name: { en: 'Purple, gold & pink', am: 'ሐምራዊ፣ ወርቃማ እና ሮዝ' } },
];

export const COLOURS = [
  { id: 'ivory', hex: '#fbf7ef', name: { en: 'Ivory', am: 'ነጭ' } },
  { id: 'blush', hex: '#efcfc8', name: { en: 'Blush', am: 'ሮዝ' } },
  { id: 'mint', hex: '#bfe0d3', name: { en: 'Mint', am: 'ሚንት' } },
  { id: 'cocoa', hex: '#6e4436', name: { en: 'Cocoa', am: 'ቡናማ' } },
  { id: 'wine', hex: '#6b1e2e', name: { en: 'Wine', am: 'ወይን ጠጅ' } },
  { id: 'emerald', hex: '#24584a', name: { en: 'Emerald', am: 'አረንጓዴ' } },
  { id: 'navy', hex: '#26304a', name: { en: 'Navy', am: 'ሰማያዊ' } },
  { id: 'charcoal', hex: '#3b3c42', name: { en: 'Charcoal', am: 'ግራጫ' } },
];

// ERLuck's collection. `photo` is the picture, `base` lists the details in that picture, which are
// the starting choices when a client makes changes. `idea: true` marks a new design idea that is
// not taken from a photo of ERLuck's work.
// price: null shows "Price on request". Add a number (ETB) to show a starting price.
export const DESIGNS = [
  { id: 'teal-wedding', cat: 'cultural', price: null, photo: 'images/collection/teal-wedding.webp', fabrics: ['shemma', 'chiffon', 'satin'],
    base: { garment: 'dress', neck: 'square', sleeve: 'puff', length: 'maxi', skirt: 'aline', places: ['hem', 'cuffs', 'neck'], main: '#fbf7ef', trim: ['#146b70', '#b8322f', '#d3b06a'] },
    name: { en: 'Teal Bridal Kemis', am: 'የሙሽራ ቀሚስ' },
    text: { en: 'A wedding dress with full sleeves and rich teal, red and gold embroidery from neckline to hem.', am: 'ከአንገት እስከ ታች በአረንጓዴ-ሰማያዊ፣ ቀይ እና ወርቃማ ጥልፍ ያጌጠ የሰርግ ቀሚስ።' } },
  { id: 'geometric', cat: 'cultural', price: null, photo: 'images/collection/geometric.webp', fabrics: ['shemma', 'chiffon'],
    base: { garment: 'dress', neck: 'round', sleeve: 'three', length: 'maxi', skirt: 'aline', places: ['hem', 'cuffs'], main: '#fdfbf6', trim: ['#fdfbf6', '#2746a0', '#e8832a'] },
    name: { en: 'Colours of Joy', am: 'የደስታ ቀለማት' },
    text: { en: 'White cotton alive with bright geometric embroidery on the skirt and sleeves.', am: 'በቀሚሱ እና በእጅጌው ላይ በደማቅ ቀለማት የተጠለፈ ነጭ ቀሚስ።' } },
  { id: 'black-gold-couple', cat: 'family', price: null, photo: 'images/collection/black-gold-couple.webp', fabrics: ['cotton', 'linen', 'shemma'],
    base: { garment: 'dress', neck: 'square', sleeve: 'puff', length: 'maxi', skirt: 'mermaid', places: ['waist', 'cuffs'], main: '#f7efe0', trim: ['#1f1a14', '#c08a2a', '#1f1a14'] },
    name: { en: 'Black & Gold Couple', am: 'ጥቁር እና ወርቃማ የጥንዶች' },
    text: { en: 'A mermaid dress and a matching shirt and trousers in cream, finished with black and gold tibeb.', am: 'ሜርሜድ ቀሚስ እና የሚመሳሰል ሸሚዝ ከሱሪ ጋር፣ በጥቁር እና ወርቃማ ጥበብ።' } },
  { id: 'rose-cross', cat: 'cultural', price: null, photo: 'images/collection/rose-cross.webp', fabrics: ['shemma', 'chiffon'],
    base: { garment: 'dress', neck: 'round', sleeve: 'long', length: 'maxi', skirt: 'aline', places: ['hem', 'cuffs', 'neck'], main: '#fbf7ef', trim: ['#d99a80', '#3e5a45', '#f3d5c5'] },
    name: { en: 'Rose Cross Kemis', am: 'ሮዝ የመስቀል ቀሚስ' },
    text: { en: 'A white Habesha dress with an embroidered cross and a wide rose-gold tibeb border.', am: 'የተጠለፈ መስቀል እና ሰፊ ሮዝ-ወርቃማ ጥበብ ያለው ነጭ የሀበሻ ቀሚስ።' } },
  { id: 'rose-shoulder', cat: 'dresses', price: null, photo: 'images/collection/rose-shoulder.webp', fabrics: ['shemma', 'chiffon', 'satin'],
    base: { garment: 'dress', neck: 'off', sleeve: 'none', length: 'maxi', skirt: 'aline', places: ['waist', 'hem', 'neck'], main: '#fbf7ef', trim: ['#b06a6c', '#ecd0c8', '#e3ae62'] },
    name: { en: 'Rose Off-Shoulder', am: 'ሮዝ ትከሻ የሚገልጥ' },
    text: { en: 'An off-the-shoulder dress with dusty-rose woven bands and a matching netela.', am: 'በሮዝ ጥበብ ያጌጠ ትከሻ የሚገልጥ ቀሚስ ከሚመሳሰል ነጠላ ጋር።' } },
  { id: 'teal-cross', cat: 'holiday', price: null, photo: 'images/collection/teal-cross.webp', fabrics: ['shemma', 'chiffon', 'satin'],
    base: { garment: 'dress', neck: 'square', sleeve: 'long', length: 'maxi', skirt: 'aline', style: 'cross', places: ['hem', 'cuffs', 'neck'], main: '#fbf7ef', trim: ['#0f7378', '#5cc4c0', '#c9a24a'] },
    name: { en: 'Teal Cross Celebration', am: 'የመስቀል በዓል ቀሚስ' },
    text: { en: 'Turquoise crosses and gold details on white. Made for graduations and holidays.', am: 'በነጭ ላይ የመስቀል እና የወርቃማ ጌጥ። ለምረቃ እና ለበዓል የሚሆን።' } },
  { id: 'brown-couple', cat: 'family', price: null, photo: 'images/collection/brown-couple.webp', fabrics: ['linen', 'cotton'],
    base: { garment: 'dress', neck: 'round', sleeve: 'short', length: 'maxi', skirt: 'ruffle', style: 'em', places: ['front', 'neck'], main: '#573037', trim: ['#573037', '#c9a24a', '#f3e3bd'] },
    name: { en: 'Cocoa Couple Set', am: 'የጥንዶች ቡናማ ስብስብ' },
    text: { en: 'A ruffled maxi dress and a matching shirt, both with golden embroidery down the front.', am: 'ከታች ሽንሽን ያለው ረጅም ቀሚስ እና የሚመሳሰል ሸሚዝ፣ ሁለቱም በወርቃማ ጥልፍ።' } },
  { id: 'yellow-flower', cat: 'dresses', price: null, photo: 'images/collection/yellow-flower.webp', fabrics: ['cotton', 'shemma', 'linen'],
    base: { garment: 'dress', neck: 'v', sleeve: 'none', length: 'knee', skirt: 'aline', style: 'flower', places: ['hem', 'waist', 'neck'], main: '#fdfcf8', trim: ['#1f7a6b', '#f2b705', '#c9571a'] },
    name: { en: 'Adey Abeba Dress', am: 'የአደይ አበባ ቀሚስ' },
    text: { en: 'A light knee-length dress with ruffles and embroidered yellow flowers.', am: 'በቢጫ አበቦች ጥልፍ ያጌጠ ቀላል አጭር ቀሚስ።' } },
  { id: 'gold-netela', cat: 'holiday', price: null, photo: 'images/collection/gold-netela.webp', fabrics: ['shemma', 'chiffon', 'satin'],
    base: { garment: 'dress', neck: 'round', sleeve: 'short', length: 'maxi', skirt: 'aline', places: ['hem', 'neck'], netela: true, main: '#fdfbf6', trim: ['#d99a1c', '#f0c65a', '#a86f0c'] },
    name: { en: 'Golden Tibeb & Netela', am: 'ወርቃማ ጥበብ ከነጠላ ጋር' },
    text: { en: 'Classic white with a deep golden tibeb border and netela.', am: 'ሰፊ ወርቃማ ጥበብ ያለው ነጭ ቀሚስ ከነጠላ ጋር።' } },
  { id: 'red-graduation', cat: 'holiday', price: null, photo: 'images/collection/red-graduation.webp', fabrics: ['shemma', 'chiffon'],
    base: { garment: 'dress', neck: 'round', sleeve: 'short', length: 'maxi', skirt: 'aline', places: ['hem', 'cuffs', 'neck'], main: '#fbf7ef', trim: ['#7d1620', '#d12f38', '#2e2a2a'] },
    name: { en: 'Graduation Red', am: 'የምረቃ ቀይ' },
    text: { en: 'A white dress with a red cross and red tibeb, for the day you have worked for.', am: 'በቀይ መስቀል እና በቀይ ጥበብ ያጌጠ የምረቃ ነጭ ቀሚስ።' } },
  { id: 'woven-belt', cat: 'dresses', price: null, photo: 'images/collection/woven-belt.webp', fabrics: ['shemma', 'cotton', 'linen'],
    base: { garment: 'dress', neck: 'round', sleeve: 'short', length: 'midi', skirt: 'aline', places: ['waist'], main: '#f8f3e8', trim: ['#9c4a2a', '#e8c65a', '#2c6a9a'] },
    name: { en: 'Woven Belt Dress', am: 'ባለ ቀበቶ ቀሚስ' },
    text: { en: 'A soft, easy dress with short sleeves and an embroidered terracotta belt.', am: 'አጭር እጅጌ እና የተጠለፈ ቀበቶ ያለው ምቹ ቀሚስ።' } },
  { id: 'turquoise-lilac', cat: 'dresses', price: null, photo: 'images/collection/turquoise-lilac.webp', fabrics: ['cotton', 'shemma', 'chiffon'],
    base: { garment: 'dress', neck: 'square', sleeve: 'three', length: 'maxi', skirt: 'ruffle', places: [], main: '#cdb8e6', trim: ['#7fc9d6', '#cdb8e6', '#ffffff'] },
    name: { en: 'Lilac Crinkle Dress', am: 'ሊላ ክሪንክል ቀሚስ' },
    text: { en: 'A turquoise bodice with a floating crinkle-cotton skirt and sleeves.', am: 'ሰማያዊ የላይኛው ክፍል እና ተንሳፋፊ የጥጥ ቀሚስ።' } },
  { id: 'turquoise-tiered', cat: 'dresses', price: null, photo: 'images/collection/turquoise-dress.webp', idea: true, fabrics: ['cotton', 'shemma', 'linen'],
    base: { garment: 'dress', neck: 'square', sleeve: 'none', length: 'maxi', skirt: 'ruffle', places: ['front'], main: '#128a94', trim: ['#17506b', '#b08d4c', '#dfeef0'] },
    name: { en: 'Turquoise Tiered Dress', am: 'ባለ ደረጃ ሰማያዊ ቀሚስ' },
    text: { en: 'A patterned woven bodice above a long, gathered skirt in three tiers.', am: 'ጥለት ያለው የላይኛው ክፍል እና ረጅም ባለ ደረጃ ቀሚስ።' } },
  { id: 'mint-celebration', cat: 'family', price: null, photo: 'images/collection/mint-family.webp', idea: true, fabrics: ['cotton', 'chiffon', 'linen'],
    base: { garment: 'dress', neck: 'off', sleeve: 'three', length: 'maxi', skirt: 'aline', places: ['waist', 'cuffs', 'hem'], main: '#8fc4b0', trim: ['#1f7a68', '#ffffff', '#b08d3c'] },
    name: { en: 'Mint Celebration Set', am: 'ሚንት የበዓል ስብስብ' },
    text: { en: 'Mum, dad and little one in matching mint and white, finished with green and gold tibeb.', am: 'እናት፣ አባት እና ልጅ በሚመሳሰል ሚንት እና ነጭ፣ በአረንጓዴ እና ወርቃማ ጥበብ ያጌጠ።' } },
  { id: 'wine-evening', cat: 'dresses', price: null, photo: 'images/collection/wine-skirt.webp', idea: true, fabrics: ['satin', 'gabardine', 'chiffon'],
    base: { main: '#6b1428' },
    name: { en: 'Wine Evening Skirt', am: 'የምሽት ወይን ጠጅ ቀሚስ' },
    text: { en: 'A long, elegant skirt in deep wine, worn with a crisp white blouse.', am: 'ከነጭ ሸሚዝ ጋር የሚለበስ ረጅም እና ውብ ወይን ጠጅ ቀሚስ።' } },
  { id: 'charcoal-suit', cat: 'suits', price: null, photo: 'images/collection/charcoal-suit.webp', idea: true, fabrics: ['wool', 'gabardine'],
    base: { main: '#3b3c42' },
    name: { en: 'Classic Charcoal Suit', am: 'ክላሲክ ግራጫ ሱፍ' },
    text: { en: 'A tailored two-piece suit, cut to your measurements for weddings, work and big days.', am: 'በልክዎ የሚሰፋ ባለ ሁለት ክፍል ሱፍ — ለሰርግ፣ ለሥራ እና ለልዩ ቀናት።' } },
  { id: 'navy-groom', cat: 'suits', price: null, photo: 'images/collection/navy-suit.webp', idea: true, fabrics: ['wool', 'satin'],
    base: { main: '#26304a' },
    name: { en: 'Navy Groom Suit', am: 'የሙሽራ ሰማያዊ ሱፍ' },
    text: { en: 'A deep navy suit with a gold tie and ivory pocket square.', am: 'ከወርቃማ ክራቫት ጋር ጥቁር ሰማያዊ ሱፍ።' } },
  { id: 'gold-shirt', cat: 'shirts', price: null, photo: 'images/collection/gold-shirt.webp', idea: true, fabrics: ['linen', 'cotton', 'shemma'],
    base: { garment: 'shirt', sleeve: 'short', places: ['cuffs', 'pocket'], main: '#ffffff', trim: ['#b8925a', '#e6d3b3', '#ffffff'] },
    name: { en: 'Gold Line Shirt', am: 'ባለ ወርቃማ መስመር ሸሚዝ' },
    text: { en: 'A crisp white short-sleeve shirt with fine gold trim on the pocket and sleeves.', am: 'በኪሱ እና በእጅጌው ላይ ወርቃማ ጌጥ ያለው ነጭ አጭር እጅጌ ሸሚዝ።' } },
  { id: 'linen-wide', cat: 'trousers', price: null, photo: 'images/collection/linen-trousers.webp', idea: true, fabrics: ['linen', 'gabardine', 'cotton'],
    base: { main: '#b9a68d' },
    name: { en: 'Wide-Leg Linen Suit', am: 'ሰፊ የሊነን ሱሪ ከጃኬት ጋር' },
    text: { en: 'High-waisted, wide-leg trousers with a matching jacket. Order the trousers alone or the full set.', am: 'ከፍ ያለ ወገብ ያለው ሰፊ ሱሪ ከሚመሳሰል ጃኬት ጋር። ሱሪውን ብቻ ወይም ሙሉውን ማዘዝ ይችላሉ።' } },
  { id: 'little-tibeb', cat: 'kids', price: null, photo: 'images/collection/kids-dress.webp', idea: true, fabrics: ['cotton', 'shemma'],
    base: { garment: 'dress', neck: 'round', sleeve: 'puff', length: 'knee', skirt: 'aline', places: ['hem', 'waist', 'neck', 'cuffs'], main: '#f7f1e6', trim: ['#d99a98', '#c9962e', '#5f7f5a'] },
    name: { en: 'Little Tibeb Dress', am: 'የልጆች ጥበብ ቀሚስ' },
    text: { en: 'A twirly dress for little ones, with puff sleeves and pink, gold and green tibeb.', am: 'ለትንንሽ ልጆች፣ ጥበብ ያለው ቆንጆ ቀሚስ።' } },
];

// Christmas looks: design ideas shown as two groups. x is where each outfit stands in the picture (%).
export const LOOKS = [
  { id: 'a', photo: 'images/christmas/group-a.webp', name: { en: 'Habesha Christmas', am: 'የሀበሻ ገና' }, items: [
    { x: 11.3, fabrics: ['chiffon'], name: { en: 'Green gown, gold border', am: 'አረንጓዴ ቀሚስ በወርቃማ ጥለት' } },
    { x: 24.6, fabrics: ['linen'], name: { en: 'Green jacket & white trousers', am: 'አረንጓዴ ጃኬት እና ነጭ ሱሪ' } },
    { x: 36.5, fabrics: ['satin'], name: { en: 'Red dress with shawl', am: 'ቀይ ቀሚስ ከሻል ጋር' } },
    { x: 49.6, fabrics: ['shemma'], name: { en: 'White dress, deep red band', am: 'ነጭ ቀሚስ በቀይ ጥለት' } },
    { x: 62.9, fabrics: ['wool'], name: { en: 'Wine suit, gold trim', am: 'ወይን ጠጅ ሱፍ በወርቃማ ጥለት' } },
    { x: 75.9, fabrics: ['shemma'], name: { en: 'White dress, black & gold border', am: 'ነጭ ቀሚስ በጥቁር እና ወርቃማ ጥለት' } },
    { x: 88.9, fabrics: ['wool'], name: { en: 'Ivory suit, gold trim', am: 'ነጭ ሱፍ በወርቃማ ጥለት' } },
  ] },
  { id: 'b', photo: 'images/christmas/group-b.webp', name: { en: 'Christmas in red', am: 'ገና በቀይ' }, items: [
    { x: 10.4, fabrics: ['satin'], name: { en: 'Red sparkle short dress', am: 'የሚያብለጨልጭ አጭር ቀይ ቀሚስ' } },
    { x: 23.2, fabrics: ['satin'], name: { en: 'Deep red evening gown', am: 'ጥቁር ቀይ የምሽት ቀሚስ' } },
    { x: 36.9, fabrics: ['satin'], name: { en: 'Red satin shirt', am: 'ቀይ ሳቲን ሸሚዝ' } },
    { x: 50.1, fabrics: ['satin'], name: { en: 'Red gown, lace neckline', am: 'ቀይ ቀሚስ በዳንቴል አንገት' } },
    { x: 62.5, fabrics: ['satin'], name: { en: 'Red dress with bow', am: 'ቀይ ቀሚስ ከቀስት ጋር' } },
    { x: 76.0, fabrics: ['wool'], name: { en: 'Black suit, red shirt', am: 'ጥቁር ሱፍ ከቀይ ሸሚዝ ጋር' } },
    { x: 89.3, fabrics: ['satin'], name: { en: 'Red shimmer tiered gown', am: 'የሚያንጸባርቅ ቀይ ቀሚስ' } },
  ] },
];

// Each look can be ordered like any other design.
DESIGNS.push(...LOOKS.flatMap((g) => g.items.map((it, i) => ({
  id: `look-${g.id}${i + 1}`, cat: 'christmas', price: null, photo: `images/christmas/${g.id}${i + 1}.webp`,
  fabrics: it.fabrics, name: it.name, text: g.name,
}))));
