// books.js
// Gestion des livres (CRUD) - VERSION COMPLÈTE avec catégories

import { state, validateBook, generateId } from './state.js';
import { modal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';

/**
 * ✅ Ouvre la modale pour ajouter un livre
 */
export function openAddBookModal() {
  const content = `
    <form id="add-book-form" class="space-y-4 p-6 max-h-[80vh] overflow-y-auto">
      <h2 class="text-xl font-semibold mb-4">Ajouter un livre</h2>
      
      <!-- ÉTAPE 1: Catégorie principale -->
      <div class="border-2 border-primary rounded-lg p-4 bg-blue-50">
        <label class="block text-sm font-semibold mb-2 text-primary">
          📚 ÉTAPE 1 : Catégorie principale *
        </label>
        <div class="grid grid-cols-2 gap-3">
          ${state.bookCategories.mainCategories.map(cat => `
            <label class="flex items-center gap-2 p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition-all">
              <input type="radio" name="main-category" value="${cat}" class="w-5 h-5" required>
              <span class="font-medium">${cat}</span>
            </label>
          `).join('')}
        </div>
      </div>
      
      <!-- ÉTAPE 2: Catégorie détaillée (désactivé par défaut) -->
      <div id="detailed-category-section" class="opacity-50 pointer-events-none">
        <label class="block text-sm font-semibold mb-2">
          📖 ÉTAPE 2 : Catégorie détaillée *
        </label>
        <select id="book-detailed-category" class="input w-full" required disabled>
          <option value="">-- Sélectionnez d'abord une catégorie principale --</option>
          ${state.bookCategories.detailedCategories.map(cat => `
            <option value="${cat}">${cat}</option>
          `).join('')}
        </select>
      </div>
      
      <!-- ÉTAPE 3: Informations du livre (désactivé par défaut) -->
      <div id="book-details-section" class="space-y-4 opacity-50 pointer-events-none">
        <div class="border-t pt-4">
          <h3 class="font-semibold mb-3">📝 ÉTAPE 3 : Informations du livre</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Numéro d'inventaire *</label>
              <input id="book-inventory" type="text" placeholder="Ex: INV-2024-001" required class="input w-full" disabled>
            </div>
            
            <div>
              <label class="block text-sm font-medium mb-1">Date d'entrée *</label>
              <input id="book-entry-date" type="date" required class="input w-full" value="${new Date().toISOString().split('T')[0]}" disabled>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label class="block text-sm font-medium mb-1">Nom de l'auteur *</label>
              <input id="book-author-lastname" type="text" placeholder="Nom de famille" required class="input w-full" disabled>
            </div>
            
            <div>
              <label class="block text-sm font-medium mb-1">Prénom de l'auteur</label>
              <input id="book-author-firstname" type="text" placeholder="Prénom" class="input w-full" disabled>
            </div>
          </div>
          
          <div class="mt-4">
            <label class="block text-sm font-medium mb-1">Titre de l'ouvrage *</label>
            <input id="book-title" type="text" placeholder="Titre complet du livre" required class="input w-full" disabled>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <label class="block text-sm font-medium mb-1">Lieu d'édition</label>
              <input id="book-place" type="text" placeholder="Paris" class="input w-full" disabled>
            </div>
            
            <div>
              <label class="block text-sm font-medium mb-1">Nom de l'éditeur</label>
              <input id="book-publisher" type="text" placeholder="Gallimard" class="input w-full" disabled>
            </div>
            
            <div>
              <label class="block text-sm font-medium mb-1">Date d'édition</label>
              <input id="book-publication-date" type="text" placeholder="2024" class="input w-full" disabled>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label class="block text-sm font-medium mb-1">Nombre de volumes *</label>
              <input id="book-volumes" type="number" min="1" value="1" required class="input w-full" disabled>
            </div>
            
            <div>
              <label class="block text-sm font-medium mb-1">Cote</label>
              <input id="book-rating" type="text" placeholder="Ex: ROM-001" class="input w-full" disabled>
            </div>
          </div>
          
          <div class="mt-4">
            <label class="block text-sm font-medium mb-1">Observation</label>
            <textarea id="book-observation" rows="3" placeholder="État du livre, remarques..." class="input w-full" disabled></textarea>
          </div>
          
          <div class="mt-4">
            <label class="block text-sm font-medium mb-1">Nombre d'exemplaires *</label>
            <input id="book-copies" type="number" min="1" value="1" required class="input w-full" disabled>
          </div>
        </div>
      </div>
      
      <div class="flex justify-end gap-2 pt-4 border-t">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" id="submit-btn" class="btn btn-primary" disabled>Ajouter le livre</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('add-book-form');
    const cancelBtn = document.getElementById('cancel-btn');
    const submitBtn = document.getElementById('submit-btn');
    const mainCategoryRadios = document.querySelectorAll('input[name="main-category"]');
    const detailedCategorySelect = document.getElementById('book-detailed-category');
    const detailedSection = document.getElementById('detailed-category-section');
    const detailsSection = document.getElementById('book-details-section');

    // ÉTAPE 1: Activation de la catégorie détaillée après sélection de la catégorie principale
    mainCategoryRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        // Activer l'étape 2
        detailedSection.classList.remove('opacity-50', 'pointer-events-none');
        detailedCategorySelect.disabled = false;
        detailedCategorySelect.innerHTML = `
          <option value="">-- Sélectionnez une catégorie --</option>
          ${state.bookCategories.detailedCategories.map(cat => `
            <option value="${cat}">${cat}</option>
          `).join('')}
        `;
        detailedCategorySelect.focus();
        
        // Réinitialiser l'étape 3
        detailsSection.classList.add('opacity-50', 'pointer-events-none');
        submitBtn.disabled = true;
      });
    });

    // ÉTAPE 2: Activation des détails après sélection de la catégorie détaillée
    detailedCategorySelect?.addEventListener('change', (e) => {
      if (e.target.value) {
        // Activer l'étape 3
        detailsSection.classList.remove('opacity-50', 'pointer-events-none');
        detailsSection.querySelectorAll('input, textarea').forEach(input => {
          input.disabled = false;
        });
        submitBtn.disabled = false;
        
        // Focus sur le premier champ
        document.getElementById('book-inventory')?.focus();
      } else {
        detailsSection.classList.add('opacity-50', 'pointer-events-none');
        submitBtn.disabled = true;
      }
    });

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    if (form) {
      form.addEventListener('submit', handleAddBook);
    }
  }, 0);
}

/**
 * ✅ Gère la soumission du formulaire d'ajout
 */
function handleAddBook(e) {
  e.preventDefault();

  // Récupérer toutes les valeurs
  const mainCategory = document.querySelector('input[name="main-category"]:checked')?.value;
  const detailedCategory = document.getElementById('book-detailed-category')?.value;
  const inventoryNumber = document.getElementById('book-inventory')?.value.trim();
  const entryDate = document.getElementById('book-entry-date')?.value;
  const authorLastName = document.getElementById('book-author-lastname')?.value.trim();
  const authorFirstName = document.getElementById('book-author-firstname')?.value.trim();
  const title = document.getElementById('book-title')?.value.trim();
  const placeOfPublication = document.getElementById('book-place')?.value.trim();
  const publisher = document.getElementById('book-publisher')?.value.trim();
  const publicationDate = document.getElementById('book-publication-date')?.value.trim();
  const numberOfVolumes = parseInt(document.getElementById('book-volumes')?.value, 10);
  const rating = document.getElementById('book-rating')?.value.trim();
  const observation = document.getElementById('book-observation')?.value.trim();
  const copies = parseInt(document.getElementById('book-copies')?.value, 10);

  // Préparer les données
  const bookData = {
    mainCategory,
    detailedCategory,
    inventoryNumber,
    authorLastName,
    title,
  };

  // Validation
  const validation = validateBook(bookData);
  if (!validation.isValid) {
    toast.error('Erreur de validation', validation.errors.join('<br>'));
    return;
  }

  // Vérifier numéro d'inventaire unique
  if (state.books.some(b => b.inventoryNumber === inventoryNumber)) {
    toast.error('Numéro existant', 'Un livre avec ce numéro d\'inventaire existe déjà.');
    return;
  }

  // Créer le livre
  const book = {
    id: generateId('BOOK'),
    mainCategory,
    detailedCategory,
    inventoryNumber,
    entryDate: entryDate || new Date().toISOString().split('T')[0],
    authorFirstName: authorFirstName || '',
    authorLastName,
    title,
    placeOfPublication: placeOfPublication || '',
    publisher: publisher || '',
    publicationDate: publicationDate || '',
    numberOfVolumes: numberOfVolumes || 1,
    rating: rating || '',
    observation: observation || '',
    totalCopies: copies || 1,
    availableCopies: copies || 1,
  };

  state.books.push(book);
  modal.close();
  
  toast.success('Livre ajouté', `"${title}" a été ajouté avec succès.`);
  
  window.dispatchEvent(new CustomEvent('books-updated'));
}

/**
 * ✅ Ouvre la modale pour modifier un livre
 */
export function editBook(id) {
  const book = state.books.find(b => b.id === id);
  if (!book) {
    toast.error('Erreur', 'Livre introuvable.');
    return;
  }

  const content = `
    <form id="edit-book-form" class="space-y-4 p-6 max-h-[80vh] overflow-y-auto">
      <h2 class="text-xl font-semibold mb-4">Modifier le livre</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Catégorie principale *</label>
          <select id="book-main-category" class="input w-full" required>
            ${state.bookCategories.mainCategories.map(cat => `
              <option value="${cat}" ${book.mainCategory === cat ? 'selected' : ''}>${cat}</option>
            `).join('')}
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Catégorie détaillée *</label>
          <select id="book-detailed-category" class="input w-full" required>
            ${state.bookCategories.detailedCategories.map(cat => `
              <option value="${cat}" ${book.detailedCategory === cat ? 'selected' : ''}>${cat}</option>
            `).join('')}
          </select>
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Numéro d'inventaire *</label>
          <input id="book-inventory" type="text" required class="input w-full" value="${book.inventoryNumber}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Date d'entrée</label>
          <input id="book-entry-date" type="date" class="input w-full" value="${book.entryDate}">
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Nom de l'auteur *</label>
          <input id="book-author-lastname" type="text" required class="input w-full" value="${book.authorLastName}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Prénom de l'auteur</label>
          <input id="book-author-firstname" type="text" class="input w-full" value="${book.authorFirstName}">
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Titre *</label>
        <input id="book-title" type="text" required class="input w-full" value="${book.title}">
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Lieu d'édition</label>
          <input id="book-place" type="text" class="input w-full" value="${book.placeOfPublication}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Éditeur</label>
          <input id="book-publisher" type="text" class="input w-full" value="${book.publisher}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Date d'édition</label>
          <input id="book-publication-date" type="text" class="input w-full" value="${book.publicationDate}">
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Nombre de volumes</label>
          <input id="book-volumes" type="number" min="1" class="input w-full" value="${book.numberOfVolumes}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Cote</label>
          <input id="book-rating" type="text" class="input w-full" value="${book.rating}">
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Observation</label>
        <textarea id="book-observation" rows="3" class="input w-full">${book.observation}</textarea>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Nombre total d'exemplaires *</label>
        <input id="book-copies" type="number" min="1" class="input w-full" value="${book.totalCopies}">
        <p class="text-xs text-muted-foreground mt-1">Disponibles : ${book.availableCopies}</p>
      </div>
      
      <div class="flex justify-end gap-2 pt-4">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" class="btn btn-primary">Enregistrer</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('edit-book-form');
    const cancelBtn = document.getElementById('cancel-btn');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    if (form) {
      form.addEventListener('submit', (e) => handleEditBook(e, id));
    }
  }, 0);
}

/**
 * ✅ Gère la soumission du formulaire de modification
 */
function handleEditBook(e, bookId) {
  e.preventDefault();

  const book = state.books.find(b => b.id === bookId);
  if (!book) return;

  const mainCategory = document.getElementById('book-main-category')?.value;
  const detailedCategory = document.getElementById('book-detailed-category')?.value;
  const inventoryNumber = document.getElementById('book-inventory')?.value.trim();
  const entryDate = document.getElementById('book-entry-date')?.value;
  const authorLastName = document.getElementById('book-author-lastname')?.value.trim();
  const authorFirstName = document.getElementById('book-author-firstname')?.value.trim();
  const title = document.getElementById('book-title')?.value.trim();
  const placeOfPublication = document.getElementById('book-place')?.value.trim();
  const publisher = document.getElementById('book-publisher')?.value.trim();
  const publicationDate = document.getElementById('book-publication-date')?.value.trim();
  const numberOfVolumes = parseInt(document.getElementById('book-volumes')?.value, 10);
  const rating = document.getElementById('book-rating')?.value.trim();
  const observation = document.getElementById('book-observation')?.value.trim();
  const newTotalCopies = parseInt(document.getElementById('book-copies')?.value, 10);

  // Validation
  if (!mainCategory || !detailedCategory || !inventoryNumber || !authorLastName || !title) {
    toast.error('Erreur', 'Veuillez remplir tous les champs obligatoires.');
    return;
  }

  // Vérifier numéro d'inventaire unique
  if (state.books.some(b => b.inventoryNumber === inventoryNumber && b.id !== bookId)) {
    toast.error('Numéro existant', 'Un autre livre avec ce numéro d\'inventaire existe déjà.');
    return;
  }

  // Vérifier copies
  const borrowedCopies = book.totalCopies - book.availableCopies;
  if (newTotalCopies < borrowedCopies) {
    toast.error('Impossible', `${borrowedCopies} copie(s) sont empruntée(s).`);
    return;
  }

  // Mettre à jour
  const copyDifference = newTotalCopies - book.totalCopies;
  book.mainCategory = mainCategory;
  book.detailedCategory = detailedCategory;
  book.inventoryNumber = inventoryNumber;
  book.entryDate = entryDate;
  book.authorLastName = authorLastName;
  book.authorFirstName = authorFirstName;
  book.title = title;
  book.placeOfPublication = placeOfPublication;
  book.publisher = publisher;
  book.publicationDate = publicationDate;
  book.numberOfVolumes = numberOfVolumes;
  book.rating = rating;
  book.observation = observation;
  book.totalCopies = newTotalCopies;
  book.availableCopies += copyDifference;

  modal.close();
  toast.success('Livre modifié', 'Les informations ont été mises à jour.');
  
  window.dispatchEvent(new CustomEvent('books-updated'));
}

// Fonctions existantes (deleteBook, restoreBook, getFilteredBooks, etc.)
export function deleteBook(id) {
  const book = state.books.find(b => b.id === id);
  if (!book) return;

  if (book.availableCopies < book.totalCopies) {
    toast.warning('Attention', 'Certaines copies sont empruntées.');
  }

  modal.confirm(
    'Archiver ce livre ?',
    `Êtes-vous sûr de vouloir archiver "${book.title}" ?`,
    () => {
      const index = state.books.findIndex(b => b.id === id);
      if (index !== -1) {
        const [archived] = state.books.splice(index, 1);
        state.archivedBooks.push(archived);
        toast.success('Livre archivé', 'Le livre a été archivé.');
        window.dispatchEvent(new CustomEvent('books-updated'));
      }
    }
  );
}

export function restoreBook(id) {
  const index = state.archivedBooks.findIndex(b => b.id === id);
  if (index !== -1) {
    const [restored] = state.archivedBooks.splice(index, 1);
    state.books.push(restored);
    toast.success('Livre restauré', 'Le livre a été restauré.');
    window.dispatchEvent(new CustomEvent('books-updated'));
  }
}

export function getFilteredBooks() {
  const searchTerm = state.search.books.toLowerCase();
  if (!searchTerm) return state.books;
  
  return state.books.filter(b =>
    b.title.toLowerCase().includes(searchTerm) ||
    b.authorLastName.toLowerCase().includes(searchTerm) ||
    b.authorFirstName.toLowerCase().includes(searchTerm) ||
    b.mainCategory.toLowerCase().includes(searchTerm) ||
    b.detailedCategory.toLowerCase().includes(searchTerm) ||
    b.inventoryNumber.toLowerCase().includes(searchTerm)
  );
}

export function getFilteredArchivedBooks() {
  const searchTerm = state.search.archives.toLowerCase();
  if (!searchTerm) return state.archivedBooks;
  
  return state.archivedBooks.filter(b =>
    b.title.toLowerCase().includes(searchTerm) ||
    b.authorLastName.toLowerCase().includes(searchTerm) ||
    b.inventoryNumber.toLowerCase().includes(searchTerm)
  );
}