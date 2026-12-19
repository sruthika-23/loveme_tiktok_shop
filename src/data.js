// Everything in the app is driven from this file.
// Prices/discounts were read from the screen recording (blurry in a few frames - edit if any are off).
const site = (f) => encodeURI(`https://www.lovemeint.com/crm/image/${f}`);
const a = (f) => `${import.meta.env.BASE_URL}assets/${f}`;

export const SHOP = {
  name: "LOVEME HQ",
  logo: "https://www.lovemeint.com/LOGO-1.png", // official logo from lovemeint.com
  handle: "@loveme_hq",
  following: "5,486", followers: "126.4K", likes: "3.2M",
  bio: ["LoveMe International Official Account 💜", "Follow our Founder's account @LOVEME KALAIG AFFILIATE"],
  link: "https://linktr.ee/lovemehqtiktok",
  search: "lovemehqofficial",
  stories: [
    { label: "SHIRDI", img: a("story1.jpg") },
    { label: "LADAKH ✨_", img: a("story2.jpg") },
    { label: "Ladakh ✨", img: a("story3.jpg") },
    { label: "Highlight", img: a("story4.jpg") },
  ],
};

// Products are split by category (layout PDF, page 1)
export const CATEGORIES = [
  { id: "all", name: "All" },
  { id: "skincare", name: "Skincare" },
  { id: "fragrance", name: "Fragrance" },
  { id: "bodycare", name: "Body care" },
];

// Variations of the main product (13). Order = gallery order 1/13 ... 13/13 and column-major in the spec grid.
export const VARIATIONS = [
  { id: "cleanser", name: "PRESTIGE CLEANSER", code: "50294", price: 37.9, was: 80, image: a("cleanser.jpg"), caption: "PRESTIGE HYDRA BALANCE CLEANSER" },
  { id: "moisturizer", name: "PRESTIGE MOISTURIZER", code: "50158", price: 37.9, was: 80, image: a("moisturizer.jpg"), caption: "PRESTIGE MOISTURIZER" },
  { id: "serum", name: "PREMIUM GOLD SERUM", code: "50010", price: 37.9, was: 80, image: a("serum.jpg"), caption: "PREMIUM GOLD SERUM" },
  { id: "sunscreen", name: "PRESTIGE SUNSCREEN", code: "50295", price: 39.9, was: 85, image: a("sunscreen.jpg"), caption: "PRESTIGE SUNSCREEN" },
  { id: "nightcream", name: "PRESTIGE NIGHT CREAM", code: "50155", price: 37.9, was: 80, image: a("nightcream.jpg"), caption: "PRESTIGE NIGHT CREAM" },
  { id: "toner", name: "10ML 24K GOLD TONER", code: "50272", price: 10, was: null, hot: true, flash: true, image: a("toner.jpg"), caption: "10ML 24K GOLD TONER" },
  { id: "combo1", name: "COMBO 1-CLEANSER+SERUM+MOIST+SPF+NIGHT CREAM+TONER", tile: "COMBO 1-CLEANSER+SE RUM+MOIST+SPF+NIGHT CREAM+TONER", code: "PR2747", price: 197.9, was: 395, image: a("combo1.jpg"), caption: "COMBO 1-CLEANSER+SERUM+MOIST+SPF+NIGHT CREAM+TONER" },
  { id: "combo2", name: "COMBO 2 - BUY 1 GET 1 GOLD SERUM", code: "PR2853", price: 69.9, was: 81, image: a("combo2.jpg"), caption: "COMBO 2 - BUY 1 GET 1 GOLD SERUM" },
  { id: "combo3", name: "COMBO 3 - PRESTIGE CLEANSER + GOLD SERUM", code: "PR2744", price: 69.9, was: 111, image: a("combo3.jpg"), caption: "COMBO 3 - PRESTIGE CLEANSER + GOLD SERUM" },
  { id: "combo4", name: "COMBO 4 - CLEANSER + NIGHT CREAM", code: "PR2827", price: 69.9, was: 120, image: a("combo4.jpg"), caption: "COMBO 4- CLEANSER + NIGHT CREAM" },
  { id: "combo5", name: "COMBO 5 - DAY SET (CLEANSER,MOIST,SERUM,SUNSCREEN)", tile: "COMBO 5 - DAY SET (CLEANSER, MOIST...", code: "PR2862", price: 179.9, was: 350, image: a("combo5.jpg"), caption: "COMBO 5 - DAY SET (CLEANSER,MOIST,SERUM,SUNSCREEN)" },
  { id: "combo6", name: "COMBO 6 - NIGHT SET (CLEANSER,SERUM,NIGHT CREAM)", tile: "COMBO 6 - NIGHT SET (CLEANSER,SERU...", code: "PR2863", price: 129.9, was: 240, image: a("combo6.jpg"), caption: "COMBO 6 - NIGHT SET (CLEANSER,SERUM,NIGHT CREAM)" },
  { id: "random", name: "RANDOM ASSORTED FACE MASK", tile: "RANDOM ASSORTED...", code: "", price: 39.9, was: null, image: site("52680_IMG-20261215-WA0065.jpg"), caption: "RANDOM ASSORTED FACE MASK" },
];

export const PRODUCTS = [
  {
    id: "prestige-set",
    category: "skincare",
    title: "SET JIMAT - LOVEME PRESTIGE SKINCARE SERIES + GIFT 5 FACE MASKS",
    tileTitle: "SET JIMAT - LOVEME PR...",
    tileImage: a("tile_set.jpg"),
    hero: a("hero.jpg"),
    fromPrice: 10,
    rating: 4.9, reviews: 84, sold: 760,
    variations: VARIATIONS,
  },
  {
    id: "face-mask",
    category: "fragrance",
    title: "SET JIMAT - FACE MASK + ROLL-ON PERFUME",
    tileTitle: "SET JIMAT - FACE MASK...",
    tileImage: a("tile_frag.jpg"),
    hero: a("tile_frag.jpg"),
    fromPrice: 9.9,
    rating: 4.9, reviews: 40, sold: 320,
    variations: null,
  },
];

// More products from lovemeint.com so the home grid never ends in empty space.
const more = (id, category, title, price, img, sold, reviews) => ({
  id, category, title, tileTitle: title, tileImage: site(img), hero: site(img),
  fromPrice: price, rating: 4.8, reviews, sold, variations: null,
});
PRODUCTS.push(
  more("random-mask", "skincare", "RANDOM FACE MASK", 39.9, "52680_IMG-20261215-WA0065.jpg", 410, 52),
  more("miss-gold-serum", "skincare", "MISS GOLD ANTI AGING GOLD SERUM", 80, "45743_WhatsApp Image 2026-10-27 at 12.14.08 (1).jpeg", 290, 61),
  more("hydrating-cleanser", "skincare", "Deep Hydrating Facial Cleanser", 40, "31763_WhatsApp Image 2026-10-12 at 08.43.39 (1).jpeg", 340, 47),
  more("mask-sweetie", "fragrance", "RANDOM MASK + 30ML SWEETIE", 39.9, "17685_IMG-20261215-WA0064.jpg", 180, 29),
  more("sweetie-3ml", "fragrance", "3ML SWEETIE PERFUME", 5, "54347_WhatsApp Image 2026-10-12 at 08.43.36 (2).jpeg", 520, 88),
  more("combo-hygiene", "bodycare", "3 PRODUCT COMBO - HYGIENE + LOTION + BODY SCRUB", 39.9, "67055_IMG-20261215-WA0053.jpg", 210, 33),
  more("anti-hairloss-shampoo", "bodycare", "300ML NOURISHING ANTI-HAIR LOSS SHAMPOO", 35, "24721_WhatsApp Image 2026-10-12 at 08.43.42 (1).jpeg", 260, 38),
  more("hair-serum", "bodycare", "Hair Perfection Serum", 40, "28273_WhatsApp Image 2026-10-12 at 08.43.43.jpeg", 230, 31),
  more("hair-mask", "bodycare", "Nourishing Leave On Hair Mask", 50, "38521_WhatsApp Image 2026-10-12 at 08.43.44.jpeg", 150, 22),
);

export const fmt = (n) => { const [i, d] = n.toFixed(2).split("."); return [i, d]; };
export const pct = (p, w) => (w ? Math.round((1 - p / w) * 100) : 0);

// Sliding banners on Home. Swap `image` for any file in /public/assets (or a full URL).
export const BANNERS = [
  { id: "b1", tag: "FLASH SALE", title: "24K Gold Toner", sub: "Only RM10 · Ends in 1 day", image: a("hero.jpg"), pid: "prestige-set", vid: "toner" },
  { id: "b2", tag: "MEGA COMBO", title: "Full Skincare Combo 1", sub: "Save 50% · RM197.90", image: a("combo1.jpg"), pid: "prestige-set", vid: "combo1" },
  { id: "b3", tag: "BUY 1 GET 1", title: "Premium Gold Serum", sub: "Combo 2 from RM69.90", image: a("combo2.jpg"), pid: "prestige-set", vid: "combo2" },
  { id: "b4", tag: "NIGHT SET", title: "Wake up glowing", sub: "Combo 6 · RM129.90", image: a("combo6.jpg"), pid: "prestige-set", vid: "combo6" },
];
