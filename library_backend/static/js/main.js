// main.js - VERSION CORRIGÉE
import { state } from './state.js';
import { auth } from './api.js';
import { router } from './router.js';
import { modal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';

// ✅ Importer toutes les fonctions
import {
  openAddBookModal,
  editBook,
  deleteBook,
  restoreBook,
} from './books.js';

import {
  openAddLoanModal,
  returnBook,
  extendLoan,
} from './loans.js';

import {
  openAddUserModal,
  editUser,
  deleteUser,
  toggleUserStatus,
} from './users.js';

// ✅ NOUVEAU : Importer les fonctions de filtrage par catégorie
import {
  booksFilter,
  renderBooksWithTabs,
} from './books-tabs.js';

/**
 * ✅ Objet global "library" - VERSION CORRIGÉE
 */
export const library = {
  // Livres
  openAddBookModal,
  editBook,
  deleteBook,
  restoreBook,
  
  // Emprunts
  openAddLoanModal,
  returnBook,
  extendLoan,
  
  // Utilisateurs
  openAddUserModal,
  editUser,
  deleteUser,
  toggleUserStatus,
  
  // ✅ NOUVEAU : Fonctions de filtrage par catégorie
  filterByMainCategory(category) {
    booksFilter.setMainCategory(category);
    router.renderBooks();
  },
  
  filterByDetailedCategory(category) {
    booksFilter.setDetailedCategory(category);
    router.renderBooks();
  },
};

// Exposer globalement
window.state = state;
window.auth = auth;
window.router = router;
window.library = library;
window.modal = modal;
window.toast = toast;

function initApp() {
  console.log('🚀 Initialisation de l\'application...');
  
  attachLoginForm();
  attachLogoutButton();
  router.init();
  
  console.log('✅ Application initialisée avec succès');
}

function attachLoginForm() {
  const loginForm = document.getElementById('login-form');
  
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('login-email');
      const passwordInput = document.getElementById('login-password');
      
      if (!emailInput || !passwordInput) {
        toast.error('Erreur', 'Formulaire de connexion incomplet.');
        return;
      }
      
      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();
      
      if (!email || !password) {
        toast.error('Erreur', 'Veuillez remplir tous les champs.');
        return;
      }
      
      const success = auth.login(email, password);
      
      if (success) {
        toast.success('Connexion réussie', `Bienvenue ${state.user.name} !`);
        router.navigate('/dashboard');
      } else {
        toast.error('Échec', 'Email ou mot de passe incorrect.');
      }
    });
  }
}

function attachLogoutButton() {
  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'logout-btn') {
      e.preventDefault();
      
      modal.confirm(
        'Déconnexion',
        'Êtes-vous sûr de vouloir vous déconnecter ?',
        () => {
          auth.logout();
          toast.info('Déconnecté', 'À bientôt !');
          router.navigate('/');
        }
      );
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}