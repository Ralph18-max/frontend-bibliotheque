// loans.js
// Gestion des emprunts avec limite de 2 livres

import { state, updateOverdueLoans, generateId } from './state.js';
import { modal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';

/**
 * ✅ Ouvre la modale pour ajouter un emprunt
 */
export function openAddLoanModal() {
  // Filtrer uniquement les utilisateurs abonnés et actifs
  const activeUsers = state.users.filter(u => 
    u.isSubscribed && 
    u.status === 'active'
  );

  // Filtrer uniquement les livres avec des copies disponibles
  const availableBooks = state.books.filter(b => b.availableCopies > 0);

  if (!activeUsers.length) {
    toast.warning('Aucun utilisateur', 'Aucun utilisateur abonné et actif disponible.');
    return;
  }

  if (!availableBooks.length) {
    toast.warning('Aucun livre', 'Aucun livre disponible pour l\'emprunt.');
    return;
  }

  const content = `
    <form id="add-loan-form" class="space-y-4 p-6">
      <h2 class="text-xl font-semibold mb-4">Nouvel emprunt</h2>
      
      <div>
        <label class="block text-sm font-medium mb-1">Utilisateur abonné *</label>
        <select id="loan-user" class="input w-full">
          <option value="">-- Sélectionnez un utilisateur --</option>
          ${activeUsers.map(u => `
            <option value="${u.id}">${u.firstName} ${u.lastName} (${u.id})</option>
          `).join('')}
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Livre *</label>
        <select id="loan-book" class="input w-full">
          <option value="">-- Sélectionnez un livre --</option>
          ${availableBooks.map(b => `
            <option value="${b.id}">${b.title} - ${b.authorLastName} (${b.availableCopies} dispo)</option>
          `).join('')}
        </select>
      </div>
      
      <div id="user-loan-info" class="text-sm p-3 bg-muted rounded-lg hidden">
        <p class="font-medium mb-1">📊 Statistiques de l'utilisateur :</p>
        <p>Emprunts actuels : <span id="current-loans" class="font-semibold">0</span> / ${state.config.maxLoans}</p>
        <p class="text-xs text-muted-foreground mt-1">
          ⚠️ Maximum ${state.config.maxLoans} livres par personne
        </p>
      </div>
      
      <div class="p-3 bg-blue-50 rounded-lg text-sm">
        <p><strong>Durée d'emprunt :</strong> ${state.config.loanDuration} jours (2 semaines)</p>
        <p class="text-xs text-muted-foreground mt-1">
          📱 Un SMS de rappel sera envoyé automatiquement en cas de retard
        </p>
      </div>
      
      <div class="flex justify-end gap-2 pt-4">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" class="btn btn-primary">Emprunter</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('add-loan-form');
    const cancelBtn = document.getElementById('cancel-btn');
    const userSelect = document.getElementById('loan-user');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    // Afficher les emprunts actuels
    if (userSelect) {
      userSelect.addEventListener('change', (e) => {
        const userId = e.target.value;
        if (userId) {
          const activeLoans = state.loans.filter(l => 
            l.userId === userId && 
            (l.status === 'active' || l.status === 'overdue')
          );
          const infoDiv = document.getElementById('user-loan-info');
          const loansSpan = document.getElementById('current-loans');
          
          if (infoDiv && loansSpan) {
            loansSpan.textContent = activeLoans.length;
            infoDiv.classList.remove('hidden');
            
            // Changer la couleur si à la limite
            if (activeLoans.length >= state.config.maxLoans) {
              infoDiv.classList.add('bg-red-50', 'border', 'border-red-200');
              infoDiv.classList.remove('bg-muted');
            } else if (activeLoans.length >= state.config.maxLoans - 1) {
              infoDiv.classList.add('bg-yellow-50', 'border', 'border-yellow-200');
              infoDiv.classList.remove('bg-muted');
            }
          }
        }
      });
    }

    if (form) {
      form.addEventListener('submit', handleAddLoan);
    }
  }, 0);
}

/**
 * ✅ Gère la soumission du formulaire d'emprunt
 */
function handleAddLoan(e) {
  e.preventDefault();

  const userId = document.getElementById('loan-user')?.value;
  const bookId = document.getElementById('loan-book')?.value;

  // Validation
  if (!userId || !bookId) {
    toast.error('Erreur', 'Veuillez sélectionner un utilisateur et un livre.');
    return;
  }

  const user = state.users.find(u => u.id === userId);
  const book = state.books.find(b => b.id === bookId);

  if (!user || !book) {
    toast.error('Erreur', 'Utilisateur ou livre introuvable.');
    return;
  }

  // ✅ Vérifier que l'utilisateur est bien abonné
  if (!user.isSubscribed) {
    toast.error('Non abonné', 'Seuls les utilisateurs abonnés peuvent emprunter des livres.');
    return;
  }

  // ✅ Vérifier la limite de 2 livres
  const activeLoans = state.loans.filter(l => 
    l.userId === userId && 
    (l.status === 'active' || l.status === 'overdue')
  );
  
  if (activeLoans.length >= state.config.maxLoans) {
    toast.error('Limite atteinte', `Maximum ${state.config.maxLoans} livres par personne. Cet utilisateur a déjà ${activeLoans.length} emprunt(s) actif(s).`);
    return;
  }

  // ✅ Vérifier disponibilité
  if (book.availableCopies <= 0) {
    toast.error('Livre indisponible', 'Aucune copie de ce livre n\'est disponible.');
    return;
  }

  // ✅ Calculer les dates (2 semaines)
  const borrowDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(borrowDate.getDate() + state.config.loanDuration);

  // Créer l'emprunt
  const loan = {
    id: generateId('LOAN'),
    bookId,
    bookTitle: book.title,
    userId,
    userName: `${user.firstName} ${user.lastName}`,
    borrowDate: borrowDate.toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
    returnDate: null,
    status: 'active',
    reminderSent: false,
  };

  state.loans.push(loan);
  book.availableCopies--;
  
  modal.close();
  toast.success('Emprunt créé', `"${book.title}" emprunté par ${user.firstName} ${user.lastName}. Retour prévu : ${loan.dueDate}`);
  
  window.dispatchEvent(new CustomEvent('loans-updated'));
  window.dispatchEvent(new CustomEvent('books-updated'));
}

/**
 * ✅ Retourner un livre
 */
export function returnBook(loanId) {
  const loan = state.loans.find(l => l.id === loanId);
  if (!loan) {
    toast.error('Erreur', 'Emprunt introuvable.');
    return;
  }

  const book = state.books.find(b => b.id === loan.bookId);
  if (!book) {
    toast.error('Erreur', 'Livre introuvable.');
    return;
  }

  // Vérifier retard
  const today = new Date();
  const dueDate = new Date(loan.dueDate);
  const isLate = today > dueDate;
  const daysLate = isLate ? Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;

  modal.confirm(
    'Confirmer le retour',
    isLate 
      ? `⚠️ Ce livre est en retard de ${daysLate} jour(s). Confirmer le retour ?`
      : `Confirmer le retour de "${loan.bookTitle}" ?`,
    () => {
      loan.status = 'returned';
      loan.returnDate = new Date().toISOString().split('T')[0];
      book.availableCopies++;
      
      if (isLate) {
        toast.warning('Retour en retard', `Livre retourné avec ${daysLate} jour(s) de retard.`);
      } else {
        toast.success('Retour validé', 'Le livre a été retourné avec succès.');
      }
      
      window.dispatchEvent(new CustomEvent('loans-updated'));
      window.dispatchEvent(new CustomEvent('books-updated'));
    }
  );
}

/**
 * ✅ Prolonger un emprunt
 */
export function extendLoan(loanId) {
  const loan = state.loans.find(l => l.id === loanId);
  if (!loan) {
    toast.error('Erreur', 'Emprunt introuvable.');
    return;
  }

  if (loan.status === 'overdue') {
    toast.error('Impossible', 'Impossible de prolonger un emprunt en retard.');
    return;
  }

  const content = `
    <form id="extend-loan-form" class="space-y-4 p-6">
      <h2 class="text-xl font-semibold mb-4">Prolonger l'emprunt</h2>
      
      <p class="text-sm text-muted-foreground">
        <strong>Livre :</strong> ${loan.bookTitle}<br>
        <strong>Emprunteur :</strong> ${loan.userName}<br>
        <strong>Date de retour actuelle :</strong> ${loan.dueDate}
      </p>
      
      <div>
        <label class="block text-sm font-medium mb-1">Prolongation</label>
        <select id="extension-duration" class="input w-full">
          <option value="7">+ 1 semaine (7 jours)</option>
          <option value="14" selected>+ 2 semaines (14 jours)</option>
        </select>
      </div>
      
      <div class="flex justify-end gap-2 pt-4">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" class="btn btn-primary">Prolonger</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('extend-loan-form');
    const cancelBtn = document.getElementById('cancel-btn');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const extensionDays = parseInt(document.getElementById('extension-duration')?.value, 10);
        const currentDueDate = new Date(loan.dueDate);
        currentDueDate.setDate(currentDueDate.getDate() + extensionDays);
        
        loan.dueDate = currentDueDate.toISOString().split('T')[0];
        
        modal.close();
        toast.success('Emprunt prolongé', `Nouvelle date de retour : ${loan.dueDate}`);
        
        window.dispatchEvent(new CustomEvent('loans-updated'));
      });
    }
  }, 0);
}

/**
 * ✅ Filtres et statistiques
 */
export function getFilteredLoans() {
  updateOverdueLoans();
  
  const searchTerm = state.search.loans.toLowerCase();
  if (!searchTerm) return state.loans;
  
  return state.loans.filter(l =>
    l.bookTitle.toLowerCase().includes(searchTerm) ||
    l.userName.toLowerCase().includes(searchTerm) ||
    l.status.toLowerCase().includes(searchTerm) ||
    l.id.toLowerCase().includes(searchTerm)
  );
}

export function getActiveLoans() {
  updateOverdueLoans();
  
  const searchTerm = state.search.returns.toLowerCase();
  const activeLoans = state.loans.filter(l => 
    l.status === 'active' || l.status === 'overdue'
  );
  
  if (!searchTerm) return activeLoans;
  
  return activeLoans.filter(l =>
    l.bookTitle.toLowerCase().includes(searchTerm) ||
    l.userName.toLowerCase().includes(searchTerm)
  );
}

export function getOverdueLoans() {
  updateOverdueLoans();
  return state.loans.filter(l => l.status === 'overdue');
}

export function getUserLoanStats(userId) {
  const userLoans = state.loans.filter(l => l.userId === userId);
  const activeLoans = userLoans.filter(l => l.status === 'active' || l.status === 'overdue');
  const completedLoans = userLoans.filter(l => l.status === 'returned');
  const overdueLoans = userLoans.filter(l => l.status === 'overdue');

  return {
    total: userLoans.length,
    active: activeLoans.length,
    completed: completedLoans.length,
    overdue: overdueLoans.length,
    canBorrow: activeLoans.length < state.config.maxLoans,
    remainingSlots: Math.max(0, state.config.maxLoans - activeLoans.length),
  };
}