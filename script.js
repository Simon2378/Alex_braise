// Counts one visit per browser session: source (QR / Google / social /
// direct / ...), classified server-side from the landing page + referrer.
(function trackVisit() {
  const params = new URLSearchParams(location.search);
  const src = params.get('src');
  const qr = src === 'qr';
  // Strip ?src=qr (or ?src=admin) from the address bar so a shared/bookmarked
  // link doesn't keep counting as a fresh scan every time it's reopened.
  if (qr || src === 'admin') {
    params.delete('src');
    const query = params.toString();
    try { history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash); } catch (err) {}
  }

  const file = location.pathname.split('/').pop().toLowerCase().replace('.html', '');
  // The VIP carte has its own statistics in the admin, apart from the classic site
  const page = file === 'vip' ? 'vip' : file === 'menu' ? 'menu' : 'home';

  // One visit per browser session for the classic site, and one for the VIP carte
  const sessionKey = page === 'vip' ? 'vipVisitCounted' : 'visitCounted';
  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, '1');
  } catch (err) {}
  // Opened from the admin's "Carte VIP" button: that's the staff, not a visitor
  if (src === 'admin' || navigator.webdriver) return;
  let ref = '';
  try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (err) {}

  fetch('/api/track', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page, ref, qr }),
  }).catch(() => {});
})();

// French/English translation engine
const translations = {
  'Voir le Menu': 'View Menu',
  "Retour à l'accueil": 'Back to Home',
  'Bonamoussadi, Face Lion Gate': 'Bonamoussadi, Opposite Lion Gate',
  'Logpom Adem, Derrière la Station Neptune': 'Logpom Adem, Behind Neptune Station',
  'Grillades au feu de bois': 'Wood-Fire Grilling',
  'Bienvenue chez': 'Welcome to',
  'Des grillades savoureuses et généreuses, préparées avec passion. Retrouvez-nous à Bonamoussadi (Face Lion Gate) et à Logpom Adem (Derrière la Station Neptune).':
    'Tasty, generous grilled dishes, prepared with passion. Find us in Bonamoussadi (Opposite Lion Gate) and Logpom Adem (Behind Neptune Station).',
  'Contact': 'Contact',
  'Nos Adresses': 'Our Locations',
  'Suivez-nous': 'Follow Us',
  'Tous droits réservés.': 'All rights reserved.',
  'Notre Menu': 'Our Menu',
  'Rechercher un plat, une boisson...': 'Search a dish, a drink...',
  'Aucun résultat trouvé. Essayez un autre mot-clé.': 'No results found. Try another keyword.',
  'Poulet': 'Chicken',
  'Viande de Bœuf & Mouton': 'Beef & Mutton',
  'Poisson': 'Fish',
  'Accompagnement': 'Side Dish',
  'Jus Naturelle': 'Fresh Juice',
  'Smoothies Mix': 'Smoothies',
  'Jus Détoxbio': 'Detox Juice',
  'Milkshakes': 'Milkshakes',
  'Boissons Classiques & Bières': 'Classic Drinks & Beers',
  'Boissons Chaudes': 'Hot Drinks',
  'Menu': 'Menu',
  'Accompagnements vendus en supplément (payants)': 'Sides sold as extras (extra charge)',
  'Frites & Riz': 'Fries & Rice',
  'Nos Boissons': 'Our Drinks',
  'Entier': 'Whole',
  'Demi': 'Half',
  'Braisé': 'Grilled',
  'Petite': 'Small',
  'Grand': 'Large',
  'Poulet Mayo': 'Chicken Mayo',
  'Poulet Yassa': 'Chicken Yassa',
  'Poulet DG': 'Chicken DG',
  'Poulet Pané': 'Breaded Chicken',
  'Poulet Braisé': 'Grilled Chicken',
  'Viande de Bœuf Braisé (Soya)': 'Grilled Beef (Soya Style)',
  "Viande de Bœuf Cuit à l'Étouffé": 'Slow-Cooked Beef',
  'Viande de Mouton Braisée': 'Grilled Mutton',
  'Sauté de Patte et Gésiers de Poulet (20 pattes, 10 gésiers)':
    'Sautéed Chicken Feet & Gizzards (20 feet, 10 gizzards)',
  'Shawarma': 'Shawarma',
  'Shawarma au Fromage': 'Cheese Shawarma',
  'Boyaux de Mouton': 'Mutton Tripe',
  'Bar': 'Sea Bass',
  'Carpe': 'Carp',
  'Maquereau': 'Mackerel',
  'Silure': 'Catfish',
  'Plantains': 'Plantains',
  'Pommes': 'Potato Fries',
  'Bobolo': 'Bobolo',
  'Fried Rice': 'Fried Rice',
  'Une sélection de jus frais pressés au choix : Orange, Ananas, Gingembre, Cassimango, Papaye, Pastèque, Mangue, Passion, Pomme, Citron, Carotte...':
    'A selection of fresh pressed juices to choose from: Orange, Pineapple, Ginger, Cassimango, Papaya, Watermelon, Mango, Passion Fruit, Apple, Lemon, Carrot...',
  'Folére': 'Folére',
  'Ananas & Mangue': 'Pineapple & Mango',
  'Ananas & Passion': 'Pineapple & Passion Fruit',
  'Ananas & Papaye': 'Pineapple & Papaya',
  'Mélange au Choix': 'Mix of Your Choice',
  'Fruits de Saison': 'Seasonal Fruits',
  'Ananas - Concombre - Pomme': 'Pineapple - Cucumber - Apple',
  'Ananas - Gingembre - Citron': 'Pineapple - Ginger - Lemon',
  'Milkshake': 'Milkshake',
  'Menthe au Lait': 'Mint Milk',
  'Sirop de Menthe': 'Mint Syrup',
  'Coca-Cola (canette)': 'Coca-Cola (can)',
  'Fanta (canette)': 'Fanta (can)',
  'Sprite (canette)': 'Sprite (can)',
  'Eau Minérale': 'Mineral Water',
  'Malta': 'Malta',
  'Guinness': 'Guinness',
  'Ice': 'Ice',
  'Heineken': 'Heineken',
  'Redbull': 'Redbull',
  'Booster (canette)': 'Booster (can)',
  'Bavaria': 'Bavaria',
  'Beaufort Lager': 'Beaufort Lager',
  'Beaufort Light': 'Beaufort Light',
  'Castel': 'Castel',
  'Castle Milk Stout': 'Castle Milk Stout',
  'Mutzig': 'Mutzig',
  '33 Export': '33 Export',
  'Skøll': 'Skøll',
  'Guinness Smooth': 'Guinness Smooth',
  'Kadji Beer': 'Kadji Beer',
  'Manyan': 'Manyan',
  'Chill Citron': 'Chill Citron',
  'Thé': 'Tea',
  'Café': 'Coffee',
  'Photo à venir': 'Photo coming soon',
  'Votre Panier': 'Your Cart',
  'Votre panier est vide.': 'Your cart is empty.',
  'Vider le panier': 'Clear Cart',
  'Commander Maintenant': 'Order Now',
  'Total': 'Total',
  'Commander': 'Order',
  'Voir': 'View',
  'Ajouter au panier pour commander': 'Add to Cart to Order',
  'Ajouté ✓': 'Added ✓',
  'Bonjour Alex Braise, je voudrais commander :': 'Hello Alex Braise, I would like to order:',
  'Saison des Fêtes': 'Holiday Season',
  'Bonne Année': 'Happy New Year',
  'Toute l’équipe Alex Braise vous souhaite une excellente nouvelle année': 'The whole Alex Braise team wishes you a wonderful New Year',
  'Toute l’équipe Alex Braise vous souhaite de joyeuses fêtes de fin d’année': 'The whole Alex Braise team wishes you happy holidays',

  // Location choice popup (home page)
  'Quel restaurant souhaitez-vous consulter ?': 'Which restaurant would you like to view?',
  'Le menu et les prix varient selon l’adresse et l’espace choisis.': 'Menus and prices vary by location and space.',
  'Face Lion Gate': 'Opposite Lion Gate',
  'Derrière la Station Neptune': 'Behind Neptune Station',
  'Expérience Premium': 'Premium Experience',
  'Espace VIP': 'VIP Lounge',
  'Bonamoussadi · Carte et tarifs exclusifs': 'Bonamoussadi · Exclusive menu & prices',

  // Link to the VIP carte from the regular Bonamoussadi menu
  'Espace VIP : carte et tarifs différents': 'VIP Lounge: different menu & prices',
  'Voir la Carte VIP': 'View the VIP Menu',

  // VIP carte (vip.html)
  'Restaurant • Espace VIP': 'Restaurant • VIP Lounge',
  'La Carte VIP': 'The VIP Menu',
  'Le goût du feu, l’élégance du terroir.': 'The taste of fire, the elegance of local tradition.',
  'Carte exclusive à l’Espace VIP': 'Exclusive to the VIP Lounge',
  'Les plats et les prix de cette carte s’appliquent uniquement à l’Espace VIP de notre restaurant de Bonamoussadi. Ils diffèrent de ceux de notre menu classique.':
    'The dishes and prices on this menu apply only to the VIP Lounge of our Bonamoussadi restaurant. They differ from those on our classic menu.',
  'Voir le menu classique': 'View the classic menu',
  'Fruits de Mer': 'Seafood',
  'Grillades': 'Grills',
  'Poulets': 'Chicken',
  'Poissons': 'Fish',
  'Accompagnements': 'Sides',
  'Formules': 'Platters',
  'Jus Naturels': 'Fresh Juices',
  'Grillades & Spécialités du Terroir': 'Grills & Local Specialties',
  'Nos Poulets': 'Our Chicken',
  'Nos Poissons': 'Our Fish',
  'Signatures & Restauration Express': 'Signatures & Quick Bites',
  'Nos Accompagnements': 'Our Sides',
  'Nos Formules Mix Grillade': 'Mixed Grill Platters',
  'Nos Jus Naturels': 'Our Fresh Juices',
  'Nos Milkshakes': 'Our Milkshakes',
  'Entier ou demi, au choix': 'Whole or half, your choice',
  'Prix unique : 7 000 FCFA': 'Single price: 7 000 FCFA',
  'Prix unique : 2 500 FCFA': 'Single price: 2 500 FCFA',
  // Menu and cart strings that had no English yet
  'Livraison à partir de 1 000 FCFA selon votre localisation.': 'Delivery from 1 000 FCFA depending on your location.',
  'Milkshakes & Boissons Glacées': 'Milkshakes & Iced Drinks',
  'Milkshake Oreo': 'Oreo Milkshake',
  'Milkshake Kinder': 'Kinder Milkshake',
  'Milkshake Spéculoos': 'Speculoos Milkshake',
  'Coca-Cola (bouteille)': 'Coca-Cola (bottle)',
  'Fanta (bouteille)': 'Fanta (bottle)',
  'Sprite (bouteille)': 'Sprite (bottle)',
  'Grande Guinness': 'Large Guinness',
  // Image descriptions and screen-reader labels (read aloud, not shown)
  'Bar Braisé': 'Grilled Sea Bass',
  'Carpe Braisé': 'Grilled Carp',
  'Maquereau Braisé': 'Grilled Mackerel',
  'Silure Braisé': 'Grilled Catfish',
  'Sauté de Patte et Gésiers de Poulet': 'Sautéed Chicken Feet & Gizzards',
  'Fanta canette': 'Fanta (can)',
  'Sprite canette': 'Sprite (can)',
  'Coca-Cola Bouteille': 'Coca-Cola (bottle)',
  'Bouteille': 'Bottle',
  'Canette': 'Can',
  'Malta Guinness (bouteille)': 'Malta Guinness (bottle)',
  'Fanta Bouteille': 'Fanta (bottle)',
  'Sprite Bouteille': 'Sprite (bottle)',
  'Eau Minérale Petit Format': 'Mineral Water, small bottle',
  'Eau Minérale Grand Format': 'Mineral Water, large bottle',
  'Pinta Negra rouge': 'Pinta Negra red',
  'Pinta Negra blanc': 'Pinta Negra white',
  'Bois Royal blanc': 'Bois Royal white',
  'The Singleton 12 ans': 'The Singleton 12 Year Old',
  'Commander sur WhatsApp': 'Order on WhatsApp',
  'Fermer': 'Close',
  'Voir le panier': 'View cart',
  'Raccourcis du menu': 'Menu shortcuts',
  'Raccourcis de la carte VIP': 'VIP menu shortcuts',
  'Rechercher dans le menu': 'Search the menu',
  'Rechercher dans la carte VIP': 'Search the VIP menu',
  'Rubriques de la carte des boissons': 'Drinks list sections',
  'Réduire la quantité': 'Decrease quantity',
  'Augmenter la quantité': 'Increase quantity',
  'Retirer cet article': 'Remove this item',

  // VIP cocktails
  'Nos Cocktails': 'Our Cocktails',
  'Avec ou sans alcool': 'With or without alcohol',
  'Sans alcool : 4 000 FCFA': 'Alcohol-free: 4 000 FCFA',
  'Cocktail Alex Braise': 'Alex Braise Cocktail',
  'La création de la maison': 'Our house creation',
  'Arc-en-Ciel': 'Rainbow',
  // what each cocktail is made of (list given by the restaurant, 2026-12-10)
  'Rhum blanc, menthe, citron vert, sucre, eau gazeuse': 'White rum, mint, lime, sugar, soda water',
  'Vodka, Schnapps pêche, jus d’orange, cranberry': 'Vodka, peach schnapps, orange juice, cranberry',
  'Rhum blanc, lait de coco, jus d’ananas': 'White rum, coconut milk, pineapple juice',
  'Tequila, Triple Sec, citron vert': 'Tequila, Triple Sec, lime',
  'Tequila, jus d’orange, grenadine': 'Tequila, orange juice, grenadine',
  'Vodka, Curaçao Bleu, jus de citron, limonade': 'Vodka, Blue Curaçao, lemon juice, lemonade',
  'Vodka, gin, rhum, tequila, Triple Sec, citron, cola': 'Vodka, gin, rum, tequila, Triple Sec, lemon, cola',
  'Vodka, Triple Sec, jus de cranberry, citron vert': 'Vodka, Triple Sec, cranberry juice, lime',
  'Rhum blanc, citron vert, sucre': 'White rum, lime, sugar',
  'Rhum blanc, rhum ambré, Triple Sec, orgeat, citron vert': 'White rum, amber rum, Triple Sec, orgeat, lime',
  'Whisky, sucre, Angostura': 'Whisky, sugar, Angostura bitters',
  'Gin, Campari, Vermouth rouge': 'Gin, Campari, red vermouth',
  'Whisky, citron, sucre, blanc d’œuf': 'Whisky, lemon, sugar, egg white',
  'Rhum ambré, cola, citron vert': 'Amber rum, cola, lime',
  'Vodka, jus de tomate, citron, Tabasco, sel de céleri': 'Vodka, tomato juice, lemon, Tabasco, celery salt',
  // VIP drinks list (Carte des Boissons)
  'Boissons': 'Drinks',
  'Le Bar de l’Espace VIP': 'The VIP Lounge Bar',
  'La Carte des Boissons': 'The Drinks List',
  'Champagnes, vins, spiritueux, bières et softs, servis frais à l’Espace VIP.':
    'Champagnes, wines, spirits, beers and soft drinks, served chilled in the VIP Lounge.',
  'Champagnes': 'Champagnes',
  'Vins': 'Wines',
  'Whiskies': 'Whiskies',
  'Spiritueux': 'Spirits',
  'Bières': 'Beers',
  'Softs': 'Soft Drinks',
  'Nos Champagnes': 'Our Champagnes',
  'Nos Vins': 'Our Wines',
  'Rouges, blancs, mousseux et liquoreux': 'Red, white, sparkling and sweet',
  'Rouge': 'Red',
  'Blanc': 'White',
  'Rosé': 'Rosé',
  'Mousseux': 'Sparkling',
  'Liquoreux': 'Sweet white',
  'Whiskies & Cognac': 'Whiskies & Cognac',
  'Chivas Regal 12 ans': 'Chivas Regal 12 Year Old',
  'Chivas Regal 18 ans': 'Chivas Regal 18 Year Old',
  'Johnnie Walker 18 ans': 'Johnnie Walker 18 Year Old',
  'Glenfiddich 12 ans': 'Glenfiddich 12 Year Old',
  'Glenfiddich 15 ans': 'Glenfiddich 15 Year Old',
  'Glenfiddich 18 ans': 'Glenfiddich 18 Year Old',
  'Lagavulin 16 ans': 'Lagavulin 16 Year Old',
  'The Macallan 12 ans Double Cask': 'The Macallan 12 Year Old Double Cask',
  'Prix sur demande': 'Price on request',
  'Autres Spiritueux': 'Other Spirits',
  'Martini Blanc': 'Martini Bianco',
  'Martini Rouge': 'Martini Rosso',
  'Nos Bières': 'Our Beers',
  'Prix unique : 2 000 FCFA': 'Single price: 2 000 FCFA',
  'Petite Guinness': 'Guinness (small)',
  'Softs & Eau': 'Soft Drinks & Water',
  'Selon la saison': 'Depending on the season',
  'Ananas': 'Pineapple',
  'Chaque accompagnement est proposé à 1 500 FCFA la portion.': 'Each side is 1 500 FCFA per portion.',
  'Servi avec un complément au choix : pommes frites, plantain ou miondo.':
    'Served with a side of your choice: fries, plantain or miondo.',
  'Un assortiment gourmand de gambas, saucisses grillées, poulet braisé et accompagnements au choix.':
    'A generous assortment of king prawns, grilled sausages, grilled chicken and sides of your choice.',
  '4 pièces': '4 pieces',
  '2 pièces': '2 pieces',
  'Gambas Grillées': 'Grilled King Prawns',
  'Saucisses Grillées': 'Grilled Sausages',
  'Servies avec complément.': 'Served with a side.',
  'Soya Braisé Fait Maison': 'Homemade Grilled Soya',
  'Tranche de Gigot de Mouton Grillée aux Épices du Terroir': 'Grilled Leg of Mutton Slice with Local Spices',
  'Viande Étouffée': 'Slow-Cooked Meat',
  'Boyaux': 'Tripe',
  'Poulet Braisé aux Épices du Terroir': 'Grilled Chicken with Local Spices',
  'Étouffé de Poulet dans sa Mayonnaise': 'Slow-Cooked Chicken in Mayonnaise',
  'Poulet DG Revisité aux Fines Herbes': 'Chicken DG Reimagined with Fine Herbs',
  'Notre riz signature.': 'Our signature rice.',
  'Shawarma Classique': 'Classic Shawarma',
  'Burger Accompagné de Frites': 'Burger with Fries',
  'Riz du Chef': 'Chef’s Rice',
  'Frites de Pommes de Terre Cajun': 'Cajun Potato Fries',
  'Rondelles de Plantain Frites': 'Fried Plantain Slices',
  'Formule Single': 'Single Platter',
  'Formule Double': 'Double Platter',
  'Formule Family': 'Family Platter',
  '2 gambas • 1 morceau de saucisse grillée • ½ poulet braisé • 1 accompagnement au choix':
    '2 king prawns • 1 piece of grilled sausage • ½ grilled chicken • 1 side of your choice',
  '4 gambas • 4 morceaux de saucisse grillée • ½ poulet braisé • 2 accompagnements au choix':
    '4 king prawns • 4 pieces of grilled sausage • ½ grilled chicken • 2 sides of your choice',
  '6 gambas • 6 morceaux de saucisse grillée • 1 poulet braisé entier • 3 accompagnements au choix':
    '6 king prawns • 6 pieces of grilled sausage • 1 whole grilled chicken • 3 sides of your choice',
  'Ananas-Passion': 'Pineapple-Passion Fruit',
  'Bissap': 'Bissap (Hibiscus)',
  'Yaourt': 'Yogurt',
  'Une expérience de braise, de saveurs et de convivialité dans votre espace VIP.':
    'An experience of fire, flavour and conviviality in your VIP lounge.',
  'Commande Espace VIP · Bonamoussadi': 'VIP Lounge order · Bonamoussadi',
  'Bonjour Alex Braise, je voudrais commander à l’Espace VIP (Bonamoussadi) :':
    'Hello Alex Braise, I would like to order from the VIP Lounge (Bonamoussadi):',
};

// vip.html sets <body class="page-vip">: its own carte, cart and order message
const isVipPage = document.body.classList.contains('page-vip');

// December festive theme: switches itself on from Dec 1 to Dec 31 (visitor's
// local date) and off again on Jan 1 — no code change needed either way.
//   Dec 1–25  : Christmas mood (holly, snow, "Saison des Fêtes")
//   Dec 26–31 : New Year mood  (gold star, gold confetti, "Bonne Année")
// Preview in any month with ?theme=december or ?theme=newyear in the URL.
(function decemberTheme() {
  const now = new Date();
  const preview = new URLSearchParams(location.search).get('theme');
  const forced = preview === 'december' || preview === 'newyear';
  if (!forced && now.getMonth() !== 11) return;

  const newYear = preview === 'newyear' || (preview !== 'december' && now.getDate() >= 26);
  const root = document.documentElement;
  root.classList.add('theme-december');
  if (newYear) root.classList.add('theme-newyear');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (min, max) => Math.random() * (max - min) + min;
  const CONFETTI_COLORS = ['#F7E2A6', '#E3BE6A', '#B8862F', '#FFF6DC', '#D9A441'];

  const STAR = '<svg class="xmas-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 14.2 9.8 23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2Z"/></svg>';

  // Logo accent: holly sprig at Christmas, a gold sparkle star for New Year
  const brand = document.querySelector('.site-header .brand');
  if (brand) {
    brand.insertAdjacentHTML('afterbegin', newYear
      ? '<svg class="xmas-holly xmas-logo-star" viewBox="0 0 40 30" aria-hidden="true">' +
        '<path d="M20 2l2.6 10.4L33 15l-10.4 2.6L20 28l-2.6-10.4L7 15l10.4-2.6Z" fill="#E3BE6A" stroke="#F7E2A6" stroke-width=".6"/>' +
        '<path d="M33 3l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="#F7E2A6"/></svg>'
      : '<svg class="xmas-holly" viewBox="0 0 40 30" aria-hidden="true">' +
        '<g fill="#1F5A37" stroke="#D9A441" stroke-width=".7" stroke-linejoin="round">' +
        '<path d="M20 18C15 10 7 8 2 11c3 1.5 2.5 4 .5 6 4-.5 6.5 2 6.5 5 3.5-3 7-4 11-4Z"/>' +
        '<path d="M20 18c5-8 13-10 18-7-3 1.5-2.5 4-.5 6-4-.5-6.5 2-6.5 5-3.5-3-7-4-11-4Z"/></g>' +
        '<g fill="none" stroke="#D9A441" stroke-width=".5" opacity=".8"><path d="M20 18C14 14 9 12.5 4 12.5"/><path d="M20 18c6-4 11-5.5 16-5.5"/></g>' +
        '<g fill="#B3121B"><circle cx="20" cy="15.5" r="3"/><circle cx="16.6" cy="19" r="2.7"/><circle cx="23.4" cy="19" r="2.7"/></g>' +
        '<g fill="#fff" opacity=".55"><circle cx="19" cy="14.5" r=".9"/><circle cx="15.8" cy="18.1" r=".8"/><circle cx="22.6" cy="18.1" r=".8"/></g>' +
        '</svg>');
  }

  // Seasonal title lockup above the main heading (home hero + menu banner)
  const title = document.querySelector('.hero-inner h1, .menu-banner h1');
  if (title) {
    const label = newYear
      ? '<span class="i18n-plain">Bonne Année</span> ' + (now.getFullYear() + 1)
      : '<span class="i18n-plain">Saison des Fêtes</span> ' + now.getFullYear();
    title.insertAdjacentHTML('beforebegin',
      '<div class="xmas-season"><span class="xmas-season-line" aria-hidden="true"></span>' + STAR +
      '<span class="xmas-season-text">' + label + '</span>' +
      STAR + '<span class="xmas-season-line" aria-hidden="true"></span></div>');
  }

  // Menu page: gold star ornament under every section title
  document.querySelectorAll('.section-heading h2, .section-heading-sub h3').forEach((h) => {
    h.insertAdjacentHTML('afterend',
      '<div class="xmas-heading-ornament" aria-hidden="true"><span></span>' + STAR + '<span></span></div>');
  });

  // Footer: gold ornament on the top edge + seasonal wishes
  const footer = document.querySelector('.site-footer');
  if (footer) {
    footer.insertAdjacentHTML('afterbegin', '<div class="xmas-footer-ornament" aria-hidden="true">' + STAR + '</div>');
    const bottom = footer.querySelector('.footer-bottom');
    if (bottom) {
      const wish = newYear
        ? 'Toute l’équipe Alex Braise vous souhaite une excellente nouvelle année'
        : 'Toute l’équipe Alex Braise vous souhaite de joyeuses fêtes de fin d’année';
      bottom.insertAdjacentHTML('afterbegin',
        '<p class="xmas-wishes">' + STAR + '<span class="i18n-plain">' + wish + '</span>' + STAR + '</p>');
    }
  }

  // Soft golden bokeh + falling snow (Christmas) or gold confetti (New Year),
  // kept inside the given section (hero / menu banner / footer)
  const addAmbient = (el, bokehCount, desktopCount, mobileCount) => {
    const layer = document.createElement('div');
    layer.className = 'xmas-ambient';
    layer.setAttribute('aria-hidden', 'true');
    let html = '';
    for (let i = 0; i < bokehCount; i++) {
      html += `<span class="xmas-bokeh" style="left:${rand(0, 100).toFixed(1)}%;top:${rand(5, 90).toFixed(1)}%;` +
        `width:${rand(8, 26).toFixed(0)}px;animation-duration:${rand(6, 12).toFixed(1)}s;animation-delay:${(-rand(0, 12)).toFixed(1)}s"></span>`;
    }
    if (!reduceMotion) {
      const count = window.innerWidth < 700 ? mobileCount : desktopCount;
      for (let i = 0; i < count; i++) {
        const common = `left:${rand(0, 100).toFixed(1)}%;animation-duration:${rand(9, 18).toFixed(1)}s;` +
          `animation-delay:${(-rand(0, 18)).toFixed(1)}s;--drift:${rand(-40, 40).toFixed(0)}px;`;
        if (newYear) {
          const w = rand(4, 8);
          const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
          html += `<span class="xmas-confetti" style="${common}width:${w.toFixed(1)}px;height:${(w * 0.45).toFixed(1)}px;` +
            `background:${color};opacity:${rand(0.6, 0.95).toFixed(2)};--spin:${rand(360, 1080).toFixed(0)}deg"></span>`;
        } else {
          const size = rand(2, 5).toFixed(1);
          html += `<span class="xmas-flake" style="${common}width:${size}px;height:${size}px;opacity:${rand(0.35, 0.85).toFixed(2)}"></span>`;
        }
      }
    }
    layer.innerHTML = html;
    const overlay = el.querySelector('.hero-overlay');
    if (overlay) overlay.after(layer); else el.prepend(layer);
    const setHeight = () => layer.style.setProperty('--fall', el.offsetHeight + 20 + 'px');
    setHeight();
    window.addEventListener('resize', setHeight);
    return layer;
  };

  if (footer) addAmbient(footer, 6, 70, 40);

  const stage = document.querySelector('.hero, .menu-banner');
  if (!stage) return;
  const ambient = addAmbient(stage, 14, 100, 50);

  // Tap / click anywhere on the hero to release a small burst of snow
  // (or gold confetti for New Year) from that spot
  if (!reduceMotion) {
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, input, select, textarea, label')) return;
      const box = stage.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      for (let i = 0; i < 16; i++) {
        const p = document.createElement('span');
        const angle = rand(0, Math.PI * 2);
        const dist = rand(40, 110);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist * 0.7;
        if (newYear) {
          const w = rand(5, 9);
          p.className = 'xmas-burst xmas-burst-confetti';
          p.style.width = w + 'px';
          p.style.height = w * 0.45 + 'px';
          p.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        } else {
          const s = rand(3, 6);
          p.className = 'xmas-burst';
          p.style.width = p.style.height = s + 'px';
        }
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        ambient.appendChild(p);
        p.animate([
          { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rand(90, 360)}deg)`, opacity: 0.9, offset: 0.45 },
          { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + rand(70, 140)}px)) rotate(${rand(360, 720)}deg)`, opacity: 0 },
        ], { duration: rand(1100, 1700), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
      }
    });
  }

})();

// The visitor's language choice is remembered from page to page (home, menu, VIP carte)
const LANG_KEY = 'alexBraiseLang';
let currentLang = 'fr';
try {
  if (localStorage.getItem(LANG_KEY) === 'en') currentLang = 'en';
} catch (err) {
  // Storage blocked (private mode): the page simply opens in French
}

const t = (frText) => (currentLang === 'en' ? (translations[frText] || frText) : frText);

const I18N_SELECTORS = [
  '.eyebrow',
  '.hero-inner p',
  '.i18n-plain',
  '.nav-actions .btn-primary',
  '.btn-liquid-label',
  '.location-item span',
  '.footer-col h3',
  '.footer-address span',
  '.menu-banner h1',
  '.menu-shortcuts a',
  '#menu-no-results',
  '.section-heading h2',
  '.section-heading-sub h3',
  '.section-sub',
  '.menu-card-tag',
  '.menu-card-body h3',
  '.menu-card-photo span',
  '.drink-paragraph',
  '.menu-card-desc',
  '#cart-title',
  '#cart-empty',
  '#cart-clear',
  '.whatsapp-float span',
  '.btn-voir',
  '.btn-add-cart',
  '.cart-delivery-note',
  '.menu-banner-location',
].join(', ');

// Announcement banner + visit tracking, both backed by the /api functions
// in this same repo (deployed as part of this same Vercel project/domain,
// so plain relative paths work — no separate base URL needed).
const BIRTHDAY_BANNER_ICON_GIFT = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1"/><rect x="3" y="7" width="18" height="4" rx="1"/><rect x="11" y="7" width="2" height="13"/><path d="M12 7c0 0-3 0-4-1.5C7.2 4.3 8.3 3 9.8 3 11 3 12 4.5 12 7Z"/><path d="M12 7c0 0 3 0 4-1.5C16.8 4.3 15.7 3 14.2 3 13 3 12 4.5 12 7Z"/></svg>';

// Empty until the admin page sets something — the banner stays hidden
// until there's an actual announcement to show.
let liveBannerMessages = { fr: '', en: '' };

const buildBannerHtml = (lang) => {
  const msg = liveBannerMessages[lang] || liveBannerMessages.fr || liveBannerMessages.en;
  return msg ? `${BIRTHDAY_BANNER_ICON_GIFT} ${msg}&nbsp;&nbsp;•&nbsp;&nbsp;` : '';
};

const applyBirthdayBanner = () => {
  const html = buildBannerHtml(currentLang);
  const bannerEl = document.querySelector('.birthday-banner');
  if (!bannerEl) return;
  if (html) {
    document.querySelectorAll('.birthday-banner-track > span').forEach((el) => { el.innerHTML = html; });
    bannerEl.style.display = '';
    document.body.classList.add('has-birthday-banner');
  } else {
    bannerEl.style.display = 'none';
    document.body.classList.remove('has-birthday-banner');
  }
};

// Pull whatever announcement is currently set in the admin page so every
// visitor sees it, with no code changes needed to post or clear it.
const fetchLiveBanner = async () => {
  try {
    const res = await fetch('/api/banner');
    if (!res.ok) return;
    const data = await res.json();
    liveBannerMessages = { fr: data?.fr || '', en: data?.en || '' };
    applyBirthdayBanner();
  } catch (err) {
    // Offline or API unreachable — banner just stays hidden.
  }
};

const applyLanguage = () => {
  document.documentElement.lang = currentLang;

  // Image descriptions: "Poulet Yassa (Demi)" and "Poulet Yassa Demi" become "Chicken Yassa (Half)",
  // "Cocktail Mojito" becomes "Mojito cocktail"; brand names stay as they are
  const translateAlt = (fr) => {
    if (currentLang !== 'en' || translations[fr]) return t(fr);
    const size = fr.match(/^(.+?) \(?(Entier|Demi)\)?$/);
    if (size) return `${t(size[1])} (${t(size[2])})`;
    const cocktail = fr.match(/^Cocktail (.+)$/);
    if (cocktail) return `${t(cocktail[1])} cocktail`;
    return fr;
  };
  document.querySelectorAll('img[alt]:not([alt=""])').forEach((img) => {
    if (!img.dataset.altFr) img.dataset.altFr = img.getAttribute('alt');
    img.alt = translateAlt(img.dataset.altFr);
  });

  // Labels read by screen readers on icon buttons, search fields and menus
  document.querySelectorAll('[aria-label]').forEach((el) => {
    if (!el.dataset.ariaFr) el.dataset.ariaFr = el.getAttribute('aria-label');
    el.setAttribute('aria-label', t(el.dataset.ariaFr));
  });

  document.querySelectorAll(I18N_SELECTORS).forEach((el) => {
    if (!el.dataset.fr) el.dataset.fr = el.textContent.trim();
    el.textContent = t(el.dataset.fr);
  });

  const searchInput = document.getElementById('menu-search-input');
  if (searchInput) {
    if (!searchInput.dataset.fr) searchInput.dataset.fr = searchInput.placeholder;
    searchInput.placeholder = t(searchInput.dataset.fr);
  }

  applyBirthdayBanner();

  document.querySelectorAll('.lang-toggle').forEach((btn) => {
    btn.textContent = currentLang === 'en' ? 'Français' : 'English';
  });
};

const toggleLanguage = () => {
  currentLang = currentLang === 'fr' ? 'en' : 'fr';
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch (err) {
    // Not remembered, but the switch still works on this page
  }
  applyLanguage();
};

// Ask which restaurant location before going to the menu (prices differ by location)
const locationModal = document.getElementById('location-modal');
const heroMenuBtn = document.querySelector('.hero-inner a.btn-liquid');
if (locationModal && heroMenuBtn) {
  const openLocationModal = () => {
    locationModal.classList.add('is-open');
    locationModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeLocationModal = () => {
    locationModal.classList.remove('is-open');
    locationModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  heroMenuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openLocationModal();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-location-close]')) closeLocationModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && locationModal.classList.contains('is-open')) closeLocationModal();
  });
}

// Menu.html: swap Poulet prices/names based on the chosen location (?loc=logpom)
// (vip.html has its own fixed carte and location line, so it is left alone)
const menuBanner = document.querySelector('.menu-banner');
if (menuBanner && !isVipPage) {
  const locationParam = new URLSearchParams(window.location.search).get('loc');
  const currentLocation = locationParam === 'logpom' ? 'logpom' : 'bonamoussadi';
  const locationLabels = {
    bonamoussadi: 'Bonamoussadi, Face Lion Gate',
    logpom: 'Logpom Adem, Derrière la Station Neptune',
  };

  const bannerH1 = menuBanner.querySelector('h1');
  if (bannerH1) {
    const sub = document.createElement('p');
    sub.className = 'menu-banner-location';
    sub.textContent = locationLabels[currentLocation];
    bannerH1.insertAdjacentElement('afterend', sub);

    // Bonamoussadi also has a VIP lounge with its own carte: say so clearly
    // and point to it, so guests there don't order from the wrong prices
    if (currentLocation === 'bonamoussadi') {
      const vipLink = document.createElement('a');
      vipLink.className = 'menu-banner-vip-link';
      vipLink.href = 'vip.html';
      vipLink.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5l4.6 3.7L12 4l4.4 7.2L21 7.5l-1.8 10.2H4.8L3 7.5Zm2 12.5h14v1.6H5V20Z"/></svg>' +
        '<span class="i18n-plain">Espace VIP : carte et tarifs différents</span>' +
        '<span class="menu-banner-vip-cta"><span class="i18n-plain">Voir la Carte VIP</span> →</span>';
      sub.insertAdjacentElement('afterend', vipLink);
    }
  }

  if (currentLocation === 'logpom') {
    const logpomOverrides = {
      'Poulet Mayo|Entier': { price: '6 000 FCFA' },
      'Poulet Mayo|Demi': { price: '3 000 FCFA' },
      'Poulet Yassa|Entier': { price: '7 000 FCFA' },
      'Poulet Yassa|Demi': { price: '3 500 FCFA' },
      'Poulet Pané|Entier': { price: '7 000 FCFA' },
      'Poulet Pané|Demi': { price: '3 500 FCFA' },
      'Poulet Braisé|Entier': { price: '5 000 FCFA' },
      'Poulet Braisé|Demi': { price: '2 500 FCFA' },
      "Poulet DG|Entier": {
        name: "Poulet Cuit à l'Étouffée",
        price: '5 000 FCFA',
        photo: "images/Poulet Cuit à l'Étouffée.png",
      },
      "Poulet DG|Demi": {
        name: "Poulet Cuit à l'Étouffée",
        price: '2 500 FCFA',
        photo: "images/demi Poulet Cuit à l'Étouffée.avif",
      },
    };

    document.querySelectorAll('#poulet .menu-card').forEach((card) => {
      const titleEl = card.querySelector('h3');
      const tagEl = card.querySelector('.menu-card-tag');
      const priceEl = card.querySelector('.menu-card-price');
      if (!titleEl || !tagEl || !priceEl) return;

      const override = logpomOverrides[`${titleEl.textContent.trim()}|${tagEl.textContent.trim()}`];
      if (!override) return;

      if (override.name) titleEl.textContent = override.name;
      priceEl.textContent = override.price;

      if (override.photo) {
        const photo = card.querySelector('.menu-card-photo');
        if (photo) {
          photo.removeAttribute('aria-hidden');
          const img = document.createElement('img');
          img.src = override.photo;
          img.alt = override.name;
          img.loading = 'lazy';
          photo.innerHTML = '';
          photo.appendChild(img);
        }
      }
    });

    // Logpom's menu only covers Poulet through Accompagnement: hide the whole Boissons section
    const boissonsSection = document.getElementById('boissons');
    if (boissonsSection) boissonsSection.classList.add('is-hidden');

    ['#jus-naturelle', '#smoothies', '#detoxbio', '#milkshakes', '#classiques', '#chaudes'].forEach((href) => {
      const shortcut = document.querySelector(`.menu-shortcuts a[href="${href}"]`);
      if (shortcut) shortcut.classList.add('is-hidden');
    });

    // Route WhatsApp orders to the Logpom number
    const whatsappFloat = document.getElementById('whatsapp-float');
    if (whatsappFloat) whatsappFloat.href = 'https://wa.me/237655713544';
  }
}

// Reveal menu cards with a fade/slide-up animation as they scroll into view
const revealCards = document.querySelectorAll('.menu-card');
if (revealCards.length && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal-ready');

  revealCards.forEach((card, index) => {
    card.style.transitionDelay = `${(index % 4) * 90}ms`;
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealCards.forEach((card) => revealObserver.observe(card));
}

// Keep the hero video playing continuously, resuming if it ever gets paused
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
  heroVideo.addEventListener('pause', () => {
    heroVideo.play().catch(() => {});
  });
}

// Auto-update footer copyright year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Add shadow to header once the page is scrolled
const header = document.querySelector('.site-header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  });
}

// Live search across the menu page
const menuSearchInput = document.getElementById('menu-search-input');
if (menuSearchInput) {
  const normalize = (text) =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const noResultsEl = document.getElementById('menu-no-results');
  const cards = Array.from(document.querySelectorAll('.menu-card'));
  const grids = Array.from(document.querySelectorAll('.menu-grid'));
  const sections = Array.from(document.querySelectorAll('.menu-section'));

  menuSearchInput.addEventListener('input', () => {
    const query = normalize(menuSearchInput.value.trim());
    let visibleCount = 0;

    cards.forEach((card) => {
      const text = normalize(card.textContent);
      const matches = query === '' || text.includes(query);
      card.classList.toggle('is-hidden', !matches);
      if (matches) visibleCount++;
    });

    grids.forEach((grid) => {
      const hasVisibleCard = grid.querySelector('.menu-card:not(.is-hidden)');
      grid.classList.toggle('is-hidden', !hasVisibleCard);
      const heading = grid.previousElementSibling;
      if (heading && heading.classList.contains('section-heading')) {
        heading.classList.toggle('is-hidden', !hasVisibleCard);
      }
    });

    sections.forEach((section) => {
      const hasVisibleGrid = section.querySelector('.menu-grid:not(.is-hidden)');
      section.classList.toggle('is-hidden', !hasVisibleGrid);
    });

    // Openers between sections (the VIP drinks list) only belong to the full menu, not to results
    document.querySelectorAll('[data-search-hide]').forEach((el) => {
      el.classList.toggle('is-hidden', query !== '');
    });

    if (noResultsEl) noResultsEl.hidden = visibleCount !== 0;
  });
}

// "Voir" button on every menu item, opening an enlarged preview modal
const menuModal = document.getElementById('menu-modal');
if (menuModal) {
  document.querySelectorAll('.menu-card-body').forEach((body) => {
    const voirBtn = document.createElement('button');
    voirBtn.type = 'button';
    voirBtn.className = 'btn-voir';
    voirBtn.textContent = 'Voir';
    body.appendChild(voirBtn);

    // Drinks are shown but not ordered online (same rule on both menus)
    const inBoissons = body.closest('#boissons, [data-no-cart]');
    if (!inBoissons) {
      const cartBtn = document.createElement('button');
      cartBtn.type = 'button';
      cartBtn.className = 'btn-add-cart';
      cartBtn.textContent = 'Ajouter au panier pour commander';
      body.appendChild(cartBtn);
    }
  });

  const modalPhoto = document.getElementById('menu-modal-photo');
  const modalTag = document.getElementById('menu-modal-tag');
  const modalTitle = document.getElementById('menu-modal-title');
  const modalPrice = document.getElementById('menu-modal-price');
  const modalDesc = document.getElementById('menu-modal-desc');

  const openMenuModal = (card) => {
    const photo = card.querySelector('.menu-card-photo');
    const tag = card.querySelector('.menu-card-tag');
    const title = card.querySelector('h3');
    const price = card.querySelector('.menu-card-price');
    const desc = card.querySelector('.menu-card-desc:not(.vip-price-alt), .drink-paragraph');
    const priceAlt = card.querySelector('.vip-price-alt');

    modalPhoto.innerHTML = photo ? photo.innerHTML : '';
    // Packshots on white keep their white panel in the preview too
    modalPhoto.classList.toggle('vip-photo-product', Boolean(photo && photo.classList.contains('vip-photo-product')));
    modalTag.textContent = tag ? tag.textContent : '';
    modalTitle.textContent = title ? title.textContent : '';
    modalPrice.textContent = price ? price.textContent : '';
    if (priceAlt) {
      const alt = document.createElement('span');
      alt.className = 'menu-modal-price-alt';
      alt.textContent = priceAlt.textContent;
      modalPrice.appendChild(alt);
    }
    modalDesc.textContent = desc ? desc.textContent : '';

    menuModal.classList.add('is-open');
    menuModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeMenuModal = () => {
    menuModal.classList.remove('is-open');
    menuModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  document.addEventListener('click', (e) => {
    const voirBtn = e.target.closest('.btn-voir');
    const photo = e.target.closest('.menu-card-photo');
    if (voirBtn || photo) {
      const card = (voirBtn || photo).closest('.menu-card');
      if (card) openMenuModal(card);
      return;
    }
    if (e.target.closest('[data-modal-close]')) {
      closeMenuModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuModal.classList.contains('is-open')) {
      closeMenuModal();
    }
  });
}

// Shopping cart: add items, view/remove in a popup, order via WhatsApp
const cartModal = document.getElementById('cart-modal');
if (cartModal) {
  // The VIP carte keeps its own cart, so VIP prices never get mixed with
  // items from the regular menu (and vice versa)
  const CART_KEY = isVipPage ? 'alexbraise_cart_vip' : 'alexbraise_cart';
  // VIP lounge is at Bonamoussadi, so it uses the Bonamoussadi number
  const WHATSAPP_NUMBER =
    new URLSearchParams(window.location.search).get('loc') === 'logpom' ? '237655713544' : '237682122185';
  const ORDER_GREETING = isVipPage
    ? 'Bonjour Alex Braise, je voudrais commander à l’Espace VIP (Bonamoussadi) :'
    : 'Bonjour Alex Braise, je voudrais commander :';

  const loadCart = () => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  };

  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  const parsePrice = (text) => {
    const match = text.replace(/\s/g, '').match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  };

  const formatPrice = (n) => n.toLocaleString('fr-FR') + ' FCFA';

  const cartBadge = document.getElementById('cart-badge');
  const cartItemsEl = document.getElementById('cart-items');
  const cartEmptyEl = document.getElementById('cart-empty');
  const cartTotalEl = document.getElementById('cart-total');
  const cartOrderBtn = document.getElementById('cart-order');

  const updateBadge = () => {
    const count = loadCart().reduce((sum, item) => sum + item.qty, 0);
    if (count > 0) {
      cartBadge.textContent = count;
      cartBadge.hidden = false;
    } else {
      cartBadge.hidden = true;
    }
  };

  const renderCart = () => {
    const cart = loadCart();
    cartItemsEl.innerHTML = '';

    if (cart.length === 0) {
      cartEmptyEl.hidden = false;
      cartOrderBtn.classList.add('is-disabled');
    } else {
      cartEmptyEl.hidden = true;
      cartOrderBtn.classList.remove('is-disabled');

      cart.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'cart-item';

        const infoEl = document.createElement('div');
        infoEl.className = 'cart-item-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'cart-item-name';
        nameEl.textContent = item.name;

        const priceEl = document.createElement('span');
        priceEl.className = 'cart-item-price';
        priceEl.textContent = formatPrice(item.price * item.qty);

        infoEl.append(nameEl, priceEl);

        const qtyEl = document.createElement('div');
        qtyEl.className = 'cart-item-qty';

        const decreaseBtn = document.createElement('button');
        decreaseBtn.type = 'button';
        decreaseBtn.className = 'qty-btn';
        decreaseBtn.dataset.qtyAction = 'decrease';
        decreaseBtn.dataset.qtyIndex = String(index);
        decreaseBtn.dataset.ariaFr = 'Réduire la quantité';
        decreaseBtn.setAttribute('aria-label', t('Réduire la quantité'));
        decreaseBtn.textContent = '−';

        const qtyValue = document.createElement('span');
        qtyValue.className = 'qty-value';
        qtyValue.textContent = item.qty;

        const increaseBtn = document.createElement('button');
        increaseBtn.type = 'button';
        increaseBtn.className = 'qty-btn';
        increaseBtn.dataset.qtyAction = 'increase';
        increaseBtn.dataset.qtyIndex = String(index);
        increaseBtn.dataset.ariaFr = 'Augmenter la quantité';
        increaseBtn.setAttribute('aria-label', t('Augmenter la quantité'));
        increaseBtn.textContent = '+';

        qtyEl.append(decreaseBtn, qtyValue, increaseBtn);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'cart-item-remove';
        removeBtn.dataset.ariaFr = 'Retirer cet article';
        removeBtn.setAttribute('aria-label', t('Retirer cet article'));
        removeBtn.dataset.removeIndex = String(index);
        removeBtn.innerHTML = '&times;';

        row.append(infoEl, qtyEl, removeBtn);
        cartItemsEl.appendChild(row);
      });
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartTotalEl.textContent = formatPrice(total);

    const lines = [t(ORDER_GREETING), ''];
    cart.forEach((item) => {
      lines.push(`- ${item.name} x${item.qty} : ${formatPrice(item.price * item.qty)}`);
    });
    lines.push('', `${t('Total')} : ${formatPrice(total)}`);
    cartOrderBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

    updateBadge();
  };

  const addToCart = (name, price) => {
    const cart = loadCart();
    const existing = cart.find((item) => item.name === name);
    if (existing) existing.qty += 1;
    else cart.push({ name, price, qty: 1 });
    saveCart(cart);
    renderCart();
  };

  const removeFromCart = (index) => {
    const cart = loadCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
  };

  const changeQty = (index, delta) => {
    const cart = loadCart();
    const item = cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart(cart);
    renderCart();
  };

  const clearCart = () => {
    saveCart([]);
    renderCart();
  };

  const openCart = () => {
    renderCart();
    cartModal.classList.add('is-open');
    cartModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeCart = () => {
    cartModal.classList.remove('is-open');
    cartModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add-cart');
    if (addBtn) {
      const card = addBtn.closest('.menu-card');
      if (card) {
        const tag = card.querySelector('.menu-card-tag');
        const title = card.querySelector('h3');
        const priceEl = card.querySelector('.menu-card-price');
        const name = tag ? `${title.textContent} (${tag.textContent})` : title.textContent;
        const price = parsePrice(priceEl ? priceEl.textContent : '0');
        addToCart(name, price);

        addBtn.classList.add('is-added');
        addBtn.textContent = t('Ajouté ✓');
        setTimeout(() => {
          addBtn.classList.remove('is-added');
          addBtn.textContent = t('Ajouter au panier pour commander');
        }, 1200);
      }
      return;
    }

    if (e.target.closest('#cart-float')) {
      openCart();
      return;
    }

    if (e.target.closest('[data-cart-close]')) {
      closeCart();
      return;
    }

    if (e.target.closest('#cart-clear')) {
      clearCart();
      return;
    }

    const removeBtn = e.target.closest('.cart-item-remove');
    if (removeBtn) {
      removeFromCart(parseInt(removeBtn.dataset.removeIndex, 10));
      return;
    }

    const qtyBtn = e.target.closest('.qty-btn');
    if (qtyBtn) {
      const delta = qtyBtn.dataset.qtyAction === 'increase' ? 1 : -1;
      changeQty(parseInt(qtyBtn.dataset.qtyIndex, 10), delta);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartModal.classList.contains('is-open')) {
      closeCart();
    }
  });

  updateBadge();
}

// Language toggle: wire the button(s) and run the initial pass now that
// every dynamically-created element (Voir / Ajouter au panier buttons) exists
document.querySelectorAll('.lang-toggle').forEach((btn) => {
  btn.addEventListener('click', toggleLanguage);
});
applyLanguage();
fetchLiveBanner();

// VIP welcome screen (vip.html): it fades out by itself; a tap or any key skips it
const vipWelcome = document.getElementById('vip-welcome');
if (vipWelcome) {
  const closeWelcome = () => vipWelcome.remove();
  if (document.documentElement.classList.contains('vip-welcome-skip')) {
    closeWelcome();
  } else {
    const skipWelcome = () => vipWelcome.classList.add('is-leaving');
    vipWelcome.addEventListener('animationend', (e) => {
      if (e.target === vipWelcome && /^vipWelcome(Out|Skip)$/.test(e.animationName)) closeWelcome();
    });
    vipWelcome.addEventListener('click', skipWelcome);
    // the page behind does not scroll while the welcome screen is up
    vipWelcome.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('keydown', skipWelcome, { once: true });
  }
}
