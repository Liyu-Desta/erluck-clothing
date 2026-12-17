// All shop content lives here, so it can be changed without touching the design.
// Everything marked EXAMPLE must be confirmed by ERLuck before the site goes public.

export const CONTACT = {
  // Fill these in with ERLuck's real details. Empty = the button is hidden.
  whatsapp: '', // international format, digits only, e.g. 2519XXXXXXXX
  telegram: '', // username without @
  phone: '', // e.g. +251 9XX XXX XXX
  instagram: 'solomonersame',
  location: { en: 'Addis Ababa, Ethiopia', am: 'አዲስ አበባ፣ ኢትዮጵያ' },
  hours: { en: 'Mon – Sat, 9:00 – 18:00', am: 'ሰኞ – ቅዳሜ፣ 3:00 – 12:00' },
};

export const CATEGORIES = ['cultural', 'dresses', 'family', 'suits', 'shirts', 'trousers', 'kids', 'holiday'];

// EXAMPLE offer. Ethiopian Christmas (Genna) is on 7 January.
export const OFFERS = [
  {
    id: 'genna',
    percent: 20,
    categories: ['holiday'],
    ends: '2027-01-07',
    title: { en: 'Genna collection — 20% off', am: 'የገና ስብስብ — 20% ቅናሽ' },
    text: {
      en: 'Celebrate Christmas in a made-to-measure holiday outfit. Order before Genna on 7 January.',
      am: 'ገናን በልክዎ በተሰፋ የበዓል ልብስ ያክብሩ። ከገና በፊት ይዘዙ።',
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

const GREEN_GOLD = ['#2f6b4f', '#c9a24a', '#8b2335'];
const ROSE = ['#e7b8b0', '#b2606a', '#f8efe9'];
const GOLD = ['#7a5a2a', '#d3b06a', '#f3e3bd'];
const MINT = ['#7fbfa8', '#ffffff', '#3f8a72'];

// EXAMPLE designs, drawn in the styles ERLuck shows on Instagram.
// price: null shows "Price on request". Add a number (ETB) to show a starting price.
export const DESIGNS = [
  { id: 'tibeb-grace', cat: 'cultural', price: null, fabrics: ['shemma', 'chiffon'],
    art: { garment: 'dress', neck: 'round', sleeve: 'long', length: 'maxi', skirt: 'aline', places: ['hem', 'front', 'cuffs', 'neck'], main: '#fbf7ef', trim: GREEN_GOLD },
    name: { en: 'Tibeb Grace', am: 'ጥበብ ግሬስ' },
    text: { en: 'A long-sleeved Habesha dress with a woven tibeb border at the hem, down the front and on the cuffs.', am: 'ከታች፣ ከፊት ለፊት እና በእጅጌዎቹ ላይ ጥበብ ያለው ረጅም እጅጌ የሀበሻ ቀሚስ።' } },
  { id: 'blush-shoulder', cat: 'dresses', price: null, fabrics: ['shemma', 'chiffon', 'satin'],
    art: { garment: 'dress', neck: 'off', sleeve: 'none', length: 'maxi', skirt: 'aline', places: ['waist', 'hem'], main: '#fbf7ef', trim: ROSE },
    name: { en: 'Blush Off-Shoulder', am: 'ብለሽ ኦፍ-ሾልደር' },
    text: { en: 'An off-the-shoulder dress with a soft frill and a blush-pink woven band at the waist.', am: 'ትከሻ የሚገልጥ፣ በወገብ ላይ ሮዝ ጥበብ ያለው ቀሚስ።' } },
  { id: 'cocoa-family', cat: 'family', price: null, fabrics: ['cotton', 'linen', 'shemma'],
    art: { bg: ['#f6eee6', '#e7d5c6'], figures: [
      { garment: 'dress', neck: 'round', sleeve: 'short', length: 'maxi', skirt: 'ruffle', style: 'em', places: ['front', 'neck'], main: '#6e4436', trim: GOLD, x: -62, s: 0.9 },
      { garment: 'shirt', sleeve: 'long', places: ['front', 'cuffs', 'collar'], main: '#6e4436', pants: '#efe6d6', trim: GOLD, style: 'em', x: 62, s: 0.9 },
    ] },
    name: { en: 'Cocoa Couple Set', am: 'የጥንዶች ቡናማ ስብስብ' },
    text: { en: 'Matching outfits for two: a ruffled maxi dress and a shirt, both with gold embroidery down the front.', am: 'ለሁለት የሚመሳሰል: ከታች ሽንሽን ያለው ረጅም ቀሚስ እና ሸሚዝ፣ ሁለቱም በወርቃማ ጥልፍ።' } },
  { id: 'mint-celebration', cat: 'family', price: null, fabrics: ['cotton', 'chiffon', 'linen'],
    art: { bg: ['#eef5f1', '#d8e8e0'], figures: [
      { garment: 'dress', neck: 'off', sleeve: 'none', length: 'maxi', skirt: 'aline', places: ['waist', 'hem'], main: '#bfe0d3', trim: MINT, x: -70, s: 0.86 },
      { garment: 'shirt', sleeve: 'long', places: ['front', 'cuffs', 'collar'], main: '#ffffff', pants: '#bfe0d3', trim: MINT, x: 70, s: 0.86 },
      { garment: 'kid', main: '#ffffff', trim: MINT, x: 0, s: 0.62 },
    ] },
    name: { en: 'Mint Celebration Set', am: 'ሚንት የበዓል ስብስብ' },
    text: { en: 'Mum, dad and little one in matching mint — made for birthdays and family photos.', am: 'እናት፣ አባት እና ልጅ በሚመሳሰል ሚንት ቀለም — ለልደት እና ለቤተሰብ ፎቶ።' } },
  { id: 'wine-evening', cat: 'dresses', price: null, fabrics: ['satin', 'gabardine', 'chiffon'],
    art: { garment: 'skirt', main: '#4a1520', top: '#fbf8f4', trim: ['#4a1520', '#c9a24a', '#fff'] },
    name: { en: 'Wine Evening Skirt', am: 'የምሽት ወይን ጠጅ ቀሚስ' },
    text: { en: 'A long, elegant skirt in deep wine, worn with a crisp white blouse.', am: 'ከነጭ ሸሚዝ ጋር የሚለበስ ረጅም እና ውብ ወይን ጠጅ ቀሚስ።' } },
  { id: 'charcoal-suit', cat: 'suits', price: null, fabrics: ['wool', 'gabardine'],
    art: { garment: 'suit', main: '#3b3c42', trim: ['#3b3c42', '#6b1e2e', '#e9d3b4'], bg: ['#f1eeea', '#dcd6cf'] },
    name: { en: 'Classic Charcoal Suit', am: 'ክላሲክ ግራጫ ሱፍ' },
    text: { en: 'A tailored two-piece suit, cut to your measurements for weddings, work and big days.', am: 'በልክዎ የሚሰፋ ባለ ሁለት ክፍል ሱፍ — ለሰርግ፣ ለሥራ እና ለልዩ ቀናት።' } },
  { id: 'navy-groom', cat: 'suits', price: null, fabrics: ['wool', 'satin'],
    art: { garment: 'suit', main: '#26304a', trim: ['#26304a', '#c9a24a', '#fbf7ef'], bg: ['#eef0f4', '#d6dbe5'] },
    name: { en: 'Navy Groom Suit', am: 'የሙሽራ ሰማያዊ ሱፍ' },
    text: { en: 'A deep navy suit with a gold tie and ivory pocket square.', am: 'ከወርቃማ ክራቫት ጋር ጥቁር ሰማያዊ ሱፍ።' } },
  { id: 'heritage-shirt', cat: 'shirts', price: null, fabrics: ['shemma', 'linen', 'cotton'],
    art: { garment: 'shirt', sleeve: 'long', places: ['front', 'cuffs', 'collar'], main: '#fbf7ef', pants: '#d9cdb8', trim: GREEN_GOLD },
    name: { en: 'Heritage Shirt', am: 'የባህል ሸሚዝ' },
    text: { en: 'A men’s cultural shirt with a mandarin collar and woven tibeb on the placket and cuffs.', am: 'ቀጥ ያለ አንገትጌ እና ከፊት ለፊት ጥበብ ያለው የወንዶች የባህል ሸሚዝ።' } },
  { id: 'linen-wide', cat: 'trousers', price: null, fabrics: ['linen', 'gabardine', 'cotton'],
    art: { garment: 'trousers', main: '#cdb999', top: '#fbf8f4', trim: ['#cdb999', '#6b1e2e', '#fff'] },
    name: { en: 'Wide-Leg Linen Trousers', am: 'ሰፊ የሊነን ሱሪ' },
    text: { en: 'High-waisted, wide-leg trousers that are cool, comfortable and smart.', am: 'ከፍ ያለ ወገብ ያለው፣ ምቹ እና ዘመናዊ ሰፊ ሱሪ።' } },
  { id: 'little-tibeb', cat: 'kids', price: null, fabrics: ['cotton', 'shemma'],
    art: { garment: 'kid', main: '#fbf7ef', trim: ['#e7b8b0', '#c9a24a', '#2f6b4f'], bg: ['#fbf1ee', '#efdcd6'] },
    name: { en: 'Little Tibeb Dress', am: 'የልጆች ጥበብ ቀሚስ' },
    text: { en: 'A twirly dress for little ones, with puff sleeves and a tibeb hem.', am: 'ለትንንሽ ልጆች፣ ጥበብ ያለው ቆንጆ ቀሚስ።' } },
  { id: 'genna-white', cat: 'holiday', price: null, fabrics: ['shemma', 'chiffon'],
    art: { garment: 'dress', neck: 'round', sleeve: 'long', length: 'maxi', skirt: 'aline', places: ['hem', 'front', 'cuffs', 'neck'], main: '#fffdf8', trim: ['#24584a', '#c9a24a', '#a3242f'], netela: true, bg: ['#f3f1ea', '#e0e3d6'] },
    name: { en: 'Genna White', am: 'የገና ነጭ' },
    text: { en: 'A white Habesha dress with a matching netela, in green, gold and red for the holidays.', am: 'ከነጠላ ጋር፣ በአረንጓዴ፣ በወርቃማ እና በቀይ ጥበብ ያጌጠ የበዓል ነጭ ቀሚስ።' } },
  { id: 'graduation', cat: 'holiday', price: null, fabrics: ['shemma', 'satin'],
    art: { garment: 'dress', neck: 'round', sleeve: 'long', length: 'maxi', skirt: 'aline', places: ['hem', 'cuffs', 'neck'], main: '#fbf7ef', trim: ['#a3242f', '#f3e3bd', '#24584a'] },
    name: { en: 'Graduation Day', am: 'የምረቃ ቀን' },
    text: { en: 'Graduate in style: a white Habesha dress with a bold red tibeb border.', am: 'በደማቅ ቀይ ጥበብ ያጌጠ የምረቃ ነጭ የሀበሻ ቀሚስ።' } },
];
