const stores = [
  'Ultra PC',
  'Next Level PC',
  'Setup Game',
  'Osaka Gaming',
  'Techspace',
  'MaxGaming',
  'PC Gamer Casa',
  'Master Gaming'
];

// Map store names to their actual real-world domains
const storeDomains = {
  'Ultra PC': 'https://www.ultrapc.ma',
  'Next Level PC': 'https://www.nextlevelpc.ma',
  'Setup Game': 'https://setupgame.ma',
  'Osaka Gaming': 'https://osaka.ma',
  'Techspace': 'https://techspace.ma',
  'MaxGaming': 'https://maxgaming.ma',
  'PC Gamer Casa': 'https://pcgamercasa.ma',
  'Master Gaming': 'https://mastergaming.ma'
};

// Base mock catalog with template items
const mockCatalog = [
  // CPUs
  {
    keywords: ['ryzen 5 5600', 'r5 5600', '5600'],
    title: 'AMD Ryzen 5 5600 (3.5 GHz / 4.4 GHz) Wraith Stealth',
    basePrice: 1450,
    category: 'component'
  },
  {
    keywords: ['ryzen 7 5700x', 'r7 5700x', '5700x'],
    title: 'AMD Ryzen 7 5700X (3.4 GHz / 4.6 GHz) Sans Ventirad',
    basePrice: 2100,
    category: 'component'
  },
  {
    keywords: ['i5 12400f', '12400f', 'core i5'],
    title: 'Intel Core i5-12400F (2.5 GHz / 4.4 GHz) 6-Core LGA1700',
    basePrice: 1350,
    category: 'component'
  },
  {
    keywords: ['i7 13700k', '13700k', 'core i7'],
    title: 'Intel Core i7-13700K (3.4 GHz / 5.4 GHz) 16-Core LGA1700',
    basePrice: 4200,
    category: 'component'
  },
  // GPUs
  {
    keywords: ['rtx 4060', '4060'],
    title: 'NVIDIA GeForce RTX 4060 8GB GDDR6 Dual Fan',
    basePrice: 3400,
    category: 'component'
  },
  {
    keywords: ['rtx 3060', '3060'],
    title: 'NVIDIA GeForce RTX 3060 12GB GDDR6 Triple Fan',
    basePrice: 3100,
    category: 'component'
  },
  {
    keywords: ['rtx 4070', '4070'],
    title: 'NVIDIA GeForce RTX 4070 Super 12GB GDDR6X',
    basePrice: 7200,
    category: 'component'
  },
  {
    keywords: ['rx 6600', '6600'],
    title: 'AMD Radeon RX 6600 8GB GDDR6 Challenger',
    basePrice: 2650,
    category: 'component'
  },
  // RAM
  {
    keywords: ['corsair vengeance', 'ram 16gb', 'ram 16g', 'ddr4 16'],
    title: 'Corsair Vengeance LPX 16GB (2x8GB) DDR4 3200MHz CL16',
    basePrice: 550,
    category: 'component'
  },
  {
    keywords: ['trident z', 'ram 32gb', 'ddr5 32'],
    title: 'G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz CL36',
    basePrice: 1650,
    category: 'component'
  },
  // Peripherals
  {
    keywords: ['clavier', 'keyboard', 'mechanical'],
    title: 'Redragon K552 KUMARA Clavier Mécanique RGB (Switch Red)',
    basePrice: 450,
    category: 'component'
  },
  {
    keywords: ['souris', 'mouse', 'wireless'],
    title: 'Logitech G502 HERO High Performance Gaming Mouse',
    basePrice: 650,
    category: 'component'
  },
  {
    keywords: ['ecran', 'monitor', 'screen', '144hz'],
    title: 'ASUS TUF Gaming VG249Q1A 23.8" IPS FHD 165Hz 1ms',
    basePrice: 1950,
    category: 'component'
  },
  {
    keywords: ['tapis', 'mouse pad', 'mousepad'],
    title: 'Tapis de Souris Gaming XL (900x400x3mm) - Noir RGB',
    basePrice: 150,
    category: 'component'
  },
  {
    keywords: ['manette', 'controller', 'gamepad'],
    title: 'Sony DualSense Wireless Controller PS5 - White',
    basePrice: 750,
    category: 'component'
  },
  // Full Gaming Builds (PC Complet)
  {
    keywords: ['pc gamer ryzen 5 5600', 'pc ryzen 5', 'build 5600'],
    title: 'PC Gamer AMD Ryzen 5 5600 / RTX 4060 8GB / 16GB DDR4 / 512GB SSD NVMe',
    basePrice: 7990,
    category: 'build'
  },
  {
    keywords: ['pc gamer rtx 3060', 'pc i5 12400f', 'build 3060'],
    title: 'PC Gamer Intel Core i5-12400F / RTX 3060 12GB / 16GB DDR4 / 1TB SSD',
    basePrice: 7490,
    category: 'build'
  },
  {
    keywords: ['pc gamer high end', 'pc gamer rtx 4070', 'build 4070'],
    title: 'PC Gamer High-End Intel i7-13700K / RTX 4070 Super / 32GB DDR5 / 1TB Gen4 SSD',
    basePrice: 16900,
    category: 'build'
  },
  {
    keywords: ['pc gamer budget', 'pc gamer cheap', 'pc gamer rx 6600'],
    title: 'PC Gamer Entry-Level AMD Ryzen 5 5500 / RX 6600 8GB / 16GB RAM / 500GB SSD',
    basePrice: 5990,
    category: 'build'
  }
];

/**
 * Searches the mock catalog and returns formatted product comparison results.
 * @param {string} query Search terms.
 * @returns {Array} List of matched mock products.
 */
function searchMockData(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  // Filter items matching the query keywords
  const matchedTemplates = mockCatalog.filter(item => 
    item.keywords.some(keyword => q.includes(keyword) || keyword.includes(q))
  );

  // If no direct matches, generate a dynamic template based on the query
  if (matchedTemplates.length === 0) {
    matchedTemplates.push({
      keywords: [q],
      title: `${query.toUpperCase()} - Edition Gaming Maroc`,
      basePrice: 1200,
      category: q.includes('pc') || q.includes('gamer') || q.includes('build') || q.includes('config') ? 'build' : 'component'
    });
  }

  const results = [];

  matchedTemplates.forEach(template => {
    stores.forEach((store, idx) => {
      // Deterministic price variation based on store name index
      const priceVariationPercent = ((idx * 7) % 15) - 7;
      const finalPrice = Math.round(template.basePrice * (1 + priceVariationPercent / 100));

      // Deterministic stock status (85% chance of being in stock)
      const inStock = ((idx + template.title.length) % 7) !== 0;
      
      // Determine standard hardware image path (using generic icons/visuals in UI)
      const imageType = template.category === 'build' ? 'pc' : 'component';

      // Resolve actual real-world store domain
      const domain = storeDomains[store] || 'https://www.google.com';

      // Construct realistic search query URL for each target store
      let link = '';
      if (store === 'Ultra PC' || store === 'Next Level PC' || store === 'Techspace') {
        link = `${domain}/recherche?s=${encodeURIComponent(query)}`;
      } else {
        link = `${domain}/?s=${encodeURIComponent(query)}&post_type=product`;
      }

      results.push({
        title: template.title,
        price: finalPrice,
        store: store,
        image: `/public/images/${imageType}.png`,
        link: link,
        inStock: inStock,
        category: template.category,
        isFallback: true
      });
    });
  });

  return results.sort((a, b) => a.price - b.price);
}

module.exports = {
  searchMockData,
  stores
};
