// dashboard.js
import { state } from './state.js';
import { router } from './router.js';
import { toast } from '../ui/toast.js';

/**
 * Dashboard logic
 */
export const dashboard = {
  /**
   * Affiche uniquement la section demandée
   * @param {string} sectionName - 'livres', 'emprunts', 'retours', 'archives', 'utilisateurs', 'parametres'
   */
  showSection(sectionName) {
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(sec => sec.classList.add('hidden'));

    const target = document.getElementById(`section-${sectionName}`);
    if (target) {
      target.classList.remove('hidden');
      document.getElementById('dashboard-title').textContent =
        sectionName.charAt(0).toUpperCase() + sectionName.slice(1);
    } else {
      toast.show('Section non trouvée', `La section "${sectionName}" n'existe pas.`);
    }
  },

  /**
   * Connecte les barres de recherche pour filtrer dynamiquement les listes
   */
  initSearch() {
    // Livres
    const searchBooks = document.getElementById('search-books');
    if (searchBooks) {
      searchBooks.addEventListener('input', (e) => {
        state.search.books = e.target.value.toLowerCase();
        router.renderBooks();
      });
    }

    // Emprunts
    const searchLoans = document.getElementById('search-loans');
    if (searchLoans) {
      searchLoans.addEventListener('input', (e) => {
        state.search.loans = e.target.value.toLowerCase();
        router.renderLoans();
      });
    }

    // Retours
    const searchReturns = document.getElementById('search-returns');
    if (searchReturns) {
      searchReturns.addEventListener('input', (e) => {
        state.search.returns = e.target.value.toLowerCase();
        router.renderReturns();
      });
    }

    // Utilisateurs
    const searchUsers = document.getElementById('search-users');
    if (searchUsers) {
      searchUsers.addEventListener('input', (e) => {
        state.search.users = e.target.value.toLowerCase();
        router.renderUsers();
      });
    }

    // Archives
    const searchArchives = document.getElementById('search-archives');
    if (searchArchives) {
      searchArchives.addEventListener('input', (e) => {
        state.search.archives = e.target.value.toLowerCase();
        router.renderArchives();
      });
    }
  },

  /**
   * Initialisation du dashboard : sidebar, recherche, section par défaut
   */
  init() {
    // Sidebar : boutons pour afficher chaque section
    const buttons = document.querySelectorAll('#sidebar-nav button');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const section = btn.textContent.toLowerCase();
        this.showSection(section);
      });
    });

    // Initialiser les barres de recherche
    this.initSearch();
  },
};

// Initialisation automatique au chargement
window.addEventListener('load', () => dashboard.init());
