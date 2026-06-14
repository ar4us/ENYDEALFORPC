// Frontend Application Controller

// 1. Stores Definition
const STORES = [
  'Ultra PC',
  'Next Level PC',
  'Setup Game',
  'Osaka Gaming',
  'Techspace',
  'MaxGaming',
  'PC Gamer Casa',
  'Master Gaming'
];

// 2. Hardware Autocomplete Vocabulary
const SUGGESTIONS_VOCAB = [
  'AMD Ryzen 5 5600',
  'AMD Ryzen 7 5700X',
  'AMD Ryzen 5 7600',
  'Intel Core i5-12400F',
  'Intel Core i7-13700K',
  'NVIDIA GeForce RTX 4060',
  'NVIDIA GeForce RTX 3060',
  'NVIDIA GeForce RTX 4070 Super',
  'AMD Radeon RX 6600',
  'AMD Radeon RX 7800 XT',
  'Corsair Vengeance 16GB',
  'G.Skill Trident Z5 32GB',
  'Kingston Fury Beast',
  'Clavier Gamer Mechanical',
  'Souris Gamer Wireless',
  'Ecran Asus TUF 144Hz',
  'Tapis de souris XL RGB',
  'Sony DualSense PS5',
  'PC Gamer Ryzen 5 5600',
  'PC Gamer RTX 4060',
  'PC Gamer Intel i5',
  'PC Gamer High End RTX 4070'
];

// 3. Translation Dictionary
const TRANSLATIONS = {
  ar: {
    siteTitle: 'قارن أسعار قطع الجيمنج بالمغرب | PC Gaming Price Comparison Morocco',
    logoSub: 'مقارنة الأسعار',
    heroTitle: 'قارن أسعار قطع الجيمنج في المغرب',
    heroSubtitle: 'ابحث عن أفضل الصفقات، قارن المخزون، ووفر أموالك عبر المتاجر المغربية الموثوقة',
    searchPlaceholder: 'مثلاً: Ryzen 5 5600, RTX 4060, Ram 16Gb...',
    searchBtn: 'ابحث الآن',
    filterTitle: 'تصفية حسب المتجر والترتيب:',
    sortLabel: 'ترتيب:',
    optPriceAsc: 'السعر: من الأقل للأعلى',
    optPriceDesc: 'السعر: من الأعلى للأقل',
    optStockFirst: 'المتوفر في المخزون أولاً',
    tabComponents: 'القطع المنفردة',
    tabBuilds: 'التجميعات الكاملة (PC Gamer)',
    emptyTitle: 'ابدأ البحث الآن',
    emptyDesc: 'أدخل اسم القطعة أو المعالج أو كارت الشاشة لمقارنة الأسعار فوراً بين 8 متاجر مغربية موثوقة.',
    noResultsTitle: 'لم نجد نتائج مطابقة',
    noResultsDesc: 'حاول استخدام كلمات مفتاحية عامة (مثال: RTX 4060 بدلاً من اسم الموديل الكامل).',
    warningText: 'تمت محاكاة بعض أسعار المتاجر بسبب قيود الحماية أو سرعة استجابة المخدمات.',
    footerText: '© 2026 Argus Compare. جميع الحقوق محفوظة. الأسعار استرشادية، يرجى تفعيل الدفع عند الاستلام دائماً لسلامتك.',
    bestOffer: 'أفضل عرض',
    inStock: 'متوفر',
    outOfStock: 'غير متوفر',
    viewDeal: 'عرض الصفقة',
    storesCount: '8 متاجر نشطة',
    dh: 'درهم'
  },
  en: {
    siteTitle: 'Moroccan PC Parts Price Comparison | Compare Gaming Hardware',
    logoSub: 'COMPARE',
    heroTitle: 'Compare Gaming PC Prices in Morocco',
    heroSubtitle: 'Search best deals, compare stock status, and save money across trusted Moroccan stores',
    searchPlaceholder: 'E.g., Ryzen 5 5600, RTX 4060, Ram 16Gb...',
    searchBtn: 'Search Now',
    filterTitle: 'Filter by Store & Sorting:',
    sortLabel: 'Sort By:',
    optPriceAsc: 'Price: Low to High',
    optPriceDesc: 'Price: High to Low',
    optStockFirst: 'In Stock First',
    tabComponents: 'Individual Parts',
    tabBuilds: 'Complete PC Builds',
    emptyTitle: 'Start Searching Now',
    emptyDesc: 'Type a component, CPU, or Graphics Card name to compare prices across 8 trusted stores.',
    noResultsTitle: 'No Matching Results Found',
    noResultsDesc: 'Try using simpler keywords (e.g., RTX 4060 instead of full model name).',
    warningText: 'Some store pricing has been simulated due to server firewall or response speeds.',
    footerText: '© 2026 Argus Compare. All rights reserved. Prices are informational. Always use cash on delivery for safety.',
    bestOffer: 'Best Offer',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    viewDeal: 'View Deal',
    storesCount: '8 Stores Active',
    dh: 'DH'
  }
};

// 4. Application State
let currentLang = 'ar';
let activeTab = 'components';
let rawSearchResults = [];
let selectedStores = [...STORES];

// DOM Elements
const htmlEl = document.documentElement;
const langToggleBtn = document.getElementById('lang-toggle');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const searchBtn = document.getElementById('search-btn');
const searchBtnText = document.getElementById('search-btn-text');
const spinner = searchBtn.querySelector('.spinner');
const autocompleteList = document.getElementById('autocomplete-list');
const storesFilterList = document.getElementById('stores-filter-list');
const sortSelect = document.getElementById('sort-select');
const resultsLoading = document.getElementById('results-loading');
const resultsGrid = document.getElementById('results-grid');
const fallbackWarning = document.getElementById('fallback-warning');
const emptyState = document.getElementById('empty-state');
const noResults = document.getElementById('no-results');

const tabComp = document.getElementById('tab-components');
const tabBuilds = document.getElementById('tab-builds');
const compCountBadge = document.getElementById('comp-count');
const buildsCountBadge = document.getElementById('builds-count');

// Static localization nodes mapping
const localizations = {
  'site-title': 'siteTitle',
  'logo-sub': 'logoSub',
  'hero-title': 'heroTitle',
  'hero-subtitle': 'heroSubtitle',
  'search-btn-text': 'searchBtn',
  'filter-title': 'filterTitle',
  'sort-label': 'sortLabel',
  'opt-price-asc': 'optPriceAsc',
  'opt-price-desc': 'optPriceDesc',
  'opt-stock-first': 'optStockFirst',
  'tab-comp-title': 'tabComponents',
  'tab-builds-title': 'tabBuilds',
  'empty-title': 'emptyTitle',
  'empty-desc': 'emptyDesc',
  'no-results-title': 'noResultsTitle',
  'no-results-desc': 'noResultsDesc',
  'warning-text': 'warningText',
  'footer-text': 'footerText',
  'footer-badge': 'storesCount'
};

// Image Load Error Handler
window.handleImgError = function(imgEl, category) {
  const defaultSvg = category === 'build' 
    ? `<svg class="product-image" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="width:70px; height:70px; color:var(--text-muted);"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="12" y1="14" x2="12" y2="14"></line><line x1="12" y1="18" x2="12" y2="18"></line><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="16" y2="10"></line></svg>`
    : `<svg class="product-image" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="width:70px; height:70px; color:var(--text-muted);"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line><line x1="10" y1="6" x2="18" y2="6"></line><line x1="10" y1="18" x2="18" y2="18"></line></svg>`;
  
  const wrapper = document.createElement('div');
  wrapper.innerHTML = defaultSvg;
  const svgEl = wrapper.firstElementChild;
  imgEl.replaceWith(svgEl);
};

// Initialize Application
function init() {
  renderStoresFilter();
  updateLocalization();
  setupEventListeners();
}

// Render Checkbox Filters for Stores
function renderStoresFilter() {
  storesFilterList.innerHTML = '';
  STORES.forEach(store => {
    const label = document.createElement('label');
    label.className = 'store-filter-label';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = store;
    checkbox.checked = true;
    
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        if (!selectedStores.includes(store)) selectedStores.push(store);
      } else {
        selectedStores = selectedStores.filter(s => s !== store);
      }
      filterAndRenderResults();
    });
    
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(store));
    storesFilterList.appendChild(label);
  });
}

// Update DOM Text Content Based on currentLang
function updateLocalization() {
  htmlEl.lang = currentLang;
  htmlEl.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  langToggleBtn.textContent = currentLang === 'ar' ? 'EN' : 'AR';
  
  // Set placeholders
  searchInput.placeholder = TRANSLATIONS[currentLang].searchPlaceholder;
  
  // Update elements
  Object.entries(localizations).forEach(([elementId, translationKey]) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.textContent = TRANSLATIONS[currentLang][translationKey];
    }
  });

  // Re-render results in new language (if available)
  if (rawSearchResults.length > 0) {
    filterAndRenderResults();
  }
}

// Set up UI Event Listeners
function setupEventListeners() {
  // Language Toggle
  langToggleBtn.addEventListener('click', () => {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    updateLocalization();
  });

  // Search trigger
  searchBtn.addEventListener('click', performSearch);
  
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      performSearch();
      closeAutocomplete();
    }
  });

  // Autocomplete suggestions
  searchInput.addEventListener('input', handleAutocompleteInput);
  
  // Clear search button
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    closeAutocomplete();
    searchInput.focus();
  });

  // Handle click outside autocomplete
  document.addEventListener('click', (e) => {
    if (e.target !== searchInput && e.target !== autocompleteList) {
      closeAutocomplete();
    }
  });

  // Tab navigation
  tabComp.addEventListener('click', () => switchTab('components'));
  tabBuilds.addEventListener('click', () => switchTab('builds'));

  // Sort change
  sortSelect.addEventListener('change', filterAndRenderResults);
}

// Handle search inputs for autocomplete matching
function handleAutocompleteInput() {
  const value = searchInput.value.trim().toLowerCase();
  
  if (value.length > 0) {
    clearSearchBtn.classList.remove('hidden');
  } else {
    clearSearchBtn.classList.add('hidden');
  }

  if (value.length < 2) {
    closeAutocomplete();
    return;
  }

  const matches = SUGGESTIONS_VOCAB.filter(item => 
    item.toLowerCase().includes(value)
  ).slice(0, 5); // limit to top 5 matches

  if (matches.length === 0) {
    closeAutocomplete();
    return;
  }

  autocompleteList.innerHTML = '';
  matches.forEach(match => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    item.textContent = match;
    item.addEventListener('click', () => {
      searchInput.value = match;
      closeAutocomplete();
      performSearch();
    });
    autocompleteList.appendChild(item);
  });

  autocompleteList.classList.remove('hidden');
}

function closeAutocomplete() {
  autocompleteList.classList.add('hidden');
  autocompleteList.innerHTML = '';
}

// Perform AJAX search call to our server
async function performSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  // Toggle loading UI
  showLoading(true);
  emptyState.classList.add('hidden');
  noResults.classList.add('hidden');
  resultsGrid.innerHTML = '';
  fallbackWarning.classList.add('hidden');

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Search request failed');
    
    rawSearchResults = await response.json();
    
    // Sort, divide, and render
    filterAndRenderResults();
  } catch (error) {
    console.error('Search error:', error);
    showEmptyOrNoResults(true);
  } finally {
    showLoading(false);
  }
}

// Filter, Sort, and Render aggregated products
function filterAndRenderResults() {
  if (rawSearchResults.length === 0) {
    showEmptyOrNoResults(true);
    return;
  }

  // 1. Filter by store
  let filtered = rawSearchResults.filter(item => selectedStores.includes(item.store));

  // 2. Sort items
  const sortBy = sortSelect.value;
  if (sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'stock-first') {
    filtered.sort((a, b) => {
      if (a.inStock === b.inStock) {
        return a.price - b.price; // same stock status: sort by price
      }
      return a.inStock ? -1 : 1; // in-stock items first
    });
  }

  // 3. Separate into Components vs PC Builds
  const components = filtered.filter(item => item.category === 'component');
  const builds = filtered.filter(item => item.category === 'build');

  // Update tabs counts
  compCountBadge.textContent = components.length;
  buildsCountBadge.textContent = builds.length;

  const activeResults = activeTab === 'components' ? components : builds;

  // Show no results view if empty
  if (activeResults.length === 0) {
    resultsGrid.innerHTML = '';
    noResults.classList.remove('hidden');
    return;
  }

  noResults.classList.add('hidden');
  resultsGrid.innerHTML = '';

  // Identify absolute lowest price to highlight the Best Offer
  const lowestPrice = activeResults.reduce((min, p) => p.inStock && p.price < min ? p.price : min, Infinity);

  // Check if warning banner should be displayed (if any store returned fallback simulated data)
  const hasFallback = activeResults.some(item => item.isFallback);
  if (hasFallback) {
    fallbackWarning.classList.remove('hidden');
  } else {
    fallbackWarning.classList.add('hidden');
  }

  // Render cards
  activeResults.forEach(product => {
    const isCheapest = product.inStock && product.price === lowestPrice;
    const card = createProductCard(product, isCheapest);
    resultsGrid.appendChild(card);
  });
}

// Create Card HTMLElement
function createProductCard(product, isCheapest) {
  const card = document.createElement('div');
  card.className = `product-card ${isCheapest ? 'best-offer-card' : ''}`;

  // Format price
  const formattedPrice = new Intl.NumberFormat(currentLang === 'ar' ? 'ar-EG' : 'en-US').format(product.price);
  const currencySymbol = TRANSLATIONS[currentLang].dh;
  const stockText = product.inStock ? TRANSLATIONS[currentLang].inStock : TRANSLATIONS[currentLang].outOfStock;
  const viewDealText = TRANSLATIONS[currentLang].viewDeal;

  // Use a generic inline gaming component or PC icon depending on type to avoid empty images
  let defaultSvg = '';
  if (product.category === 'build') {
    defaultSvg = `<svg class="product-image" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="width:70px; height:70px; color:var(--text-muted);"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="12" y1="14" x2="12" y2="14"></line><line x1="12" y1="18" x2="12" y2="18"></line><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="16" y2="10"></line></svg>`;
  } else {
    defaultSvg = `<svg class="product-image" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="width:70px; height:70px; color:var(--text-muted);"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line><line x1="10" y1="6" x2="18" y2="6"></line><line x1="10" y1="18" x2="18" y2="18"></line></svg>`;
  }

  card.innerHTML = `
    <div class="product-image-container">
      <span class="store-logo-tag">${product.store}</span>
      ${product.image && !product.image.includes('placeholder') && !product.image.includes('pc.png') && !product.image.includes('component.png')
        ? `<img class="product-image" src="${product.image}" alt="${product.title}" onerror="handleImgError(this, '${product.category}')">`
        : defaultSvg
      }
    </div>
    <div class="product-details">
      <h3 class="product-title" title="${product.title}">${product.title}</h3>
      <div class="product-meta-row">
        <div class="price-container">
          <span class="price-value">${formattedPrice}</span>
          <span class="price-unit">${currencySymbol}</span>
        </div>
        <span class="stock-tag ${product.inStock ? 'in-stock' : 'out-of-stock'}">
          <span class="dot"></span>
          ${stockText}
        </span>
      </div>
      <a href="${product.link}" target="_blank" rel="noopener noreferrer" class="product-link-btn">
        ${viewDealText}
        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      </a>
    </div>
  `;

  return card;
}

// Switch between Components vs PC Builds tabs
function switchTab(tabName) {
  if (activeTab === tabName) return;
  activeTab = tabName;
  
  if (tabName === 'components') {
    tabComp.classList.add('active');
    tabBuilds.classList.remove('active');
  } else {
    tabComp.classList.remove('active');
    tabBuilds.classList.add('active');
  }

  filterAndRenderResults();
}

// Control skeleton loading state visibility
function showLoading(isLoading) {
  if (isLoading) {
    resultsLoading.classList.remove('hidden');
    resultsGrid.classList.add('hidden');
    searchBtn.disabled = true;
    spinner.classList.remove('hidden');
    searchBtnText.classList.add('hidden');
  } else {
    resultsLoading.classList.add('hidden');
    resultsGrid.classList.remove('hidden');
    searchBtn.disabled = false;
    spinner.classList.add('hidden');
    searchBtnText.classList.remove('hidden');
  }
}

// Toggle display of error/empty states
function showEmptyOrNoResults(isEmpty) {
  resultsGrid.innerHTML = '';
  if (isEmpty) {
    noResults.classList.remove('hidden');
  } else {
    emptyState.classList.remove('hidden');
  }
  compCountBadge.textContent = '0';
  buildsCountBadge.textContent = '0';
}

// Run initial loading
document.addEventListener('DOMContentLoaded', init);
