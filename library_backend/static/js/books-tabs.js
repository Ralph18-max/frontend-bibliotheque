// books-tabs.js
// Système d'onglets à 2 niveaux pour la gestion des livres

import { state } from './state.js';

/**
 * ✅ Obtenir les livres filtrés par catégorie
 */
export function getBooksByCategory(mainCategory = null, detailedCategory = null) {
  let filtered = state.books;
  
  // Niveau 1 : Filtrer par catégorie principale
  if (mainCategory && mainCategory !== 'Tous') {
    filtered = filtered.filter(b => b.mainCategory === mainCategory);
  }
  
  // Niveau 2 : Filtrer par catégorie détaillée
  if (detailedCategory && detailedCategory !== 'Tous') {
    filtered = filtered.filter(b => b.detailedCategory === detailedCategory);
  }
  
  // Appliquer la recherche si active
  const searchTerm = state.search.books.toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(b =>
      b.title.toLowerCase().includes(searchTerm) ||
      b.authorLastName.toLowerCase().includes(searchTerm) ||
      b.authorFirstName.toLowerCase().includes(searchTerm) ||
      b.inventoryNumber.toLowerCase().includes(searchTerm)
    );
  }
  
  return filtered;
}

/**
 * ✅ Compter les livres par catégorie principale
 */
export function countByMainCategory() {
  return {
    'Tous': state.books.length,
    'Jeune': state.books.filter(b => b.mainCategory === 'Jeune').length,
    'Adulte': state.books.filter(b => b.mainCategory === 'Adulte').length,
  };
}

/**
 * ✅ Compter les livres par catégorie détaillée (pour une catégorie principale)
 */
export function countByDetailedCategory(mainCategory) {
  let books = state.books;
  
  // Filtrer par catégorie principale si spécifiée
  if (mainCategory && mainCategory !== 'Tous') {
    books = books.filter(b => b.mainCategory === mainCategory);
  }
  
  // Compter par catégorie détaillée
  const counts = { 'Tous': books.length };
  
  books.forEach(book => {
    if (!counts[book.detailedCategory]) {
      counts[book.detailedCategory] = 0;
    }
    counts[book.detailedCategory]++;
  });
  
  // Retourner seulement les catégories qui ont des livres
  return counts;
}

/**
 * ✅ Générer le HTML des onglets niveau 1 (Tous / Jeune / Adulte)
 */
export function renderMainCategoryTabs(activeMainCategory = 'Tous') {
  const counts = countByMainCategory();
  
  const tabs = ['Tous', 'Jeune', 'Adulte'];
  
  return tabs.map(category => {
    const isActive = category === activeMainCategory;
    const count = counts[category] || 0;
    
    return `
      <button 
        class="tab-trigger ${isActive ? 'active' : ''}"
        data-main-category="${category}"
        onclick="window.library.filterByMainCategory('${category}')"
      >
        ${getCategoryIcon(category)} ${category}
        <span class="ml-2 px-2 py-0.5 rounded-full text-xs ${isActive ? 'bg-white bg-opacity-30' : 'bg-gray-200 text-gray-700'}">
          ${count}
        </span>
      </button>
    `;
  }).join('');
}

/**
 * ✅ Générer le HTML des onglets niveau 2 (Catégories détaillées)
 */
export function renderDetailedCategoryTabs(mainCategory, activeDetailedCategory = 'Tous') {
  const counts = countByDetailedCategory(mainCategory);
  
  // Obtenir les catégories qui ont des livres, triées par nom
  const categories = ['Tous', ...Object.keys(counts)
    .filter(cat => cat !== 'Tous' && counts[cat] > 0)
    .sort()];
  
  if (categories.length <= 1) {
    // Pas de sous-catégories, ne rien afficher
    return '';
  }
  
  return `
    <div class="detailed-tabs-container mt-3 p-2 bg-gray-50 rounded-lg overflow-x-auto">
      <div class="flex gap-2 flex-nowrap min-w-max">
        ${categories.map(category => {
          const isActive = category === activeDetailedCategory;
          const count = counts[category] || 0;
          
          return `
            <button 
              class="detailed-tab ${isActive ? 'active' : ''} whitespace-nowrap"
              data-detailed-category="${category}"
              onclick="window.library.filterByDetailedCategory('${category}')"
            >
              ${category}
              <span class="ml-1 text-xs ${isActive ? 'opacity-80' : 'text-gray-500'}">
                (${count})
              </span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/**
 * ✅ Générer le HTML complet de la liste des livres avec onglets
 */
export function renderBooksWithTabs(mainCategory = 'Tous', detailedCategory = 'Tous') {
  const books = getBooksByCategory(mainCategory, detailedCategory);
  const mainCounts = countByMainCategory();
  
  return `
    <div class="space-y-4">
      <!-- Barre de recherche et bouton ajouter -->
      <div class="flex justify-between items-center gap-4">
        <div class="flex-1 relative">
          <input 
            type="text" 
            id="search-books" 
            placeholder="🔍 Rechercher un livre (titre, auteur, ISBN)..." 
            class="input w-full pl-10"
            value="${state.search.books}"
          >
          <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
        <button onclick="library.openAddBookModal()" class="btn btn-primary whitespace-nowrap">
          + Ajouter un livre
        </button>
      </div>
      
      <!-- Onglets Niveau 1 : Tous / Jeune / Adulte -->
      <div class="tabs">
        <div class="tabs-list">
          ${renderMainCategoryTabs(mainCategory)}
        </div>
      </div>
      
      <!-- Onglets Niveau 2 : Catégories détaillées -->
      ${renderDetailedCategoryTabs(mainCategory, detailedCategory)}
      
      <!-- Statistiques rapides -->
      <div class="flex items-center gap-4 text-sm text-muted-foreground">
        <span>📊 ${books.length} livre(s) affiché(s)</span>
        ${mainCategory !== 'Tous' ? `
          <span>•</span>
          <span>📚 ${mainCategory}</span>
        ` : ''}
        ${detailedCategory !== 'Tous' ? `
          <span>•</span>
          <span>${detailedCategory}</span>
        ` : ''}
        <span>•</span>
        <span>✅ ${books.filter(b => b.availableCopies > 0).length} disponible(s)</span>
      </div>
      
      <!-- Liste des livres -->
      ${books.length === 0 ? `
        <div class="text-center py-12 text-muted-foreground">
          <p class="text-lg">Aucun livre trouvé</p>
          <p class="text-sm mt-2">
            ${state.search.books 
              ? 'Essayez une autre recherche' 
              : 'Commencez par ajouter des livres à votre bibliothèque'}
          </p>
        </div>
      ` : `
        <div class="space-y-2">
          ${books.map(book => renderBookCard(book)).join('')}
        </div>
      `}
    </div>
  `;
}

/**
 * ✅ Générer une carte de livre
 */
function renderBookCard(book) {
  const availabilityColor = book.availableCopies > 0 ? 'text-green-600' : 'text-red-600';
  const availabilityIcon = book.availableCopies > 0 ? '✅' : '❌';
  
  return `
    <div class="bg-card p-4 rounded-lg border border-border hover:shadow-md transition-all">
      <div class="flex justify-between items-start gap-4">
        <div class="flex-1">
          <div class="flex items-start gap-3">
            <!-- Icône de livre selon disponibilité -->
            <div class="text-3xl flex-shrink-0">
              ${book.availableCopies > 5 ? '📗' : book.availableCopies > 0 ? '📙' : '📕'}
            </div>
            
            <div class="flex-1">
              <h3 class="font-semibold text-lg">${book.title}</h3>
              <p class="text-sm text-muted-foreground">
                Par ${book.authorFirstName} ${book.authorLastName}
              </p>
              
              <div class="flex flex-wrap gap-2 mt-2">
                <!-- Badges de catégories -->
                <span class="text-xs px-2 py-1 rounded-full ${book.mainCategory === 'Jeune' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">
                  ${book.mainCategory}
                </span>
                <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                  ${book.detailedCategory}
                </span>
                
                <!-- Disponibilité -->
                <span class="text-xs px-2 py-1 rounded-full ${book.availableCopies > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                  ${availabilityIcon} ${book.availableCopies}/${book.totalCopies} disponible(s)
                </span>
              </div>
              
              <div class="flex gap-4 mt-2 text-xs text-muted-foreground">
                <span>📋 ${book.inventoryNumber}</span>
                ${book.publisher ? `<span>📖 ${book.publisher}</span>` : ''}
                ${book.publicationDate ? `<span>📅 ${book.publicationDate}</span>` : ''}
              </div>
            </div>
          </div>
        </div>
        
        <!-- Boutons d'action -->
        <div class="flex gap-2 flex-shrink-0">
          <button onclick="library.editBook('${book.id}')" class="btn btn-sm btn-secondary">
            ✏️ Modifier
          </button>
          <button onclick="library.deleteBook('${book.id}')" class="btn btn-sm btn-danger">
            📦 Archiver
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * ✅ Obtenir l'icône selon la catégorie
 */
function getCategoryIcon(category) {
  const icons = {
    'Tous': '📚',
    'Jeune': '👶',
    'Adulte': '👤',
  };
  return icons[category] || '📚';
}

/**
 * ✅ État actuel des filtres (pour persistance)
 */
export const booksFilter = {
  mainCategory: 'Tous',
  detailedCategory: 'Tous',
  
  setMainCategory(category) {
    this.mainCategory = category;
    this.detailedCategory = 'Tous'; // Reset le niveau 2
  },
  
  setDetailedCategory(category) {
    this.detailedCategory = category;
  },
  
  reset() {
    this.mainCategory = 'Tous';
    this.detailedCategory = 'Tous';
  }
};

/**
 * ✅ Statistiques par catégorie (pour le dashboard)
 */
export function getBooksCategoryStats() {
  const mainCategoryCounts = countByMainCategory();
  const jeuneDetailed = countByDetailedCategory('Jeune');
  const adulteDetailed = countByDetailedCategory('Adulte');
  
  return {
    byMainCategory: mainCategoryCounts,
    jeune: {
      total: mainCategoryCounts['Jeune'],
      byDetailedCategory: jeuneDetailed,
      topCategories: getTopCategories(jeuneDetailed, 5),
    },
    adulte: {
      total: mainCategoryCounts['Adulte'],
      byDetailedCategory: adulteDetailed,
      topCategories: getTopCategories(adulteDetailed, 5),
    },
    mostPopular: getMostPopularCategories(5),
    availability: {
      available: state.books.filter(b => b.availableCopies > 0).length,
      unavailable: state.books.filter(b => b.availableCopies === 0).length,
    }
  };
}

/**
 * ✅ Obtenir les catégories les plus fournies
 */
function getTopCategories(counts, limit = 5) {
  return Object.entries(counts)
    .filter(([cat]) => cat !== 'Tous')
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([category, count]) => ({ category, count }));
}

/**
 * ✅ Obtenir les catégories détaillées les plus fournies (tous confondus)
 */
function getMostPopularCategories(limit = 5) {
  const counts = {};
  
  state.books.forEach(book => {
    if (!counts[book.detailedCategory]) {
      counts[book.detailedCategory] = 0;
    }
    counts[book.detailedCategory]++;
  });
  
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([category, count]) => ({ category, count }));
}