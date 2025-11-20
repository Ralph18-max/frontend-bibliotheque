// router.js
// ✅ SYSTÈME DE ROUTING UNIQUE ET CENTRALISÉ

import { state, getStatistics } from './state.js';
import { auth } from './api.js';
import { toast } from '../ui/toast.js';
import { 
  openAddBookModal, 
  editBook, 
  deleteBook, 
  restoreBook,
  getFilteredBooks,
  getFilteredArchivedBooks 
} from './books.js';
import { 
  openAddLoanModal, 
  returnBook, 
  extendLoan,
  getFilteredLoans,
  getActiveLoans,
  getOverdueLoans 
} from './loans.js';
import { 
  openAddUserModal, 
  editUser, 
  deleteUser,
  toggleUserStatus,
  getFilteredUsers 
} from './users.js';

export const router = {
  /**
   * ✅ Initialisation du router
   */
  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('load', () => this.handleRoute());
    
    // ✅ Écouter les événements personnalisés pour rafraîchir
    window.addEventListener('books-updated', () => {
      if (state.currentRoute === '/dashboard/livres') this.renderBooks();
      if (state.currentRoute === '/dashboard/archives') this.renderArchives();
    });
    
    window.addEventListener('loans-updated', () => {
      if (state.currentRoute === '/dashboard/emprunts') this.renderLoans();
      if (state.currentRoute === '/dashboard/retours') this.renderReturns();
    });
    
    window.addEventListener('users-updated', () => {
      if (state.currentRoute === '/dashboard/utilisateurs') this.renderUsers();
    });
  },

  /**
   * ✅ Gestion des routes
   */
  handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    state.currentRoute = hash;

    // ✅ Protection des routes dashboard
    if (hash.startsWith('/dashboard') && !auth.isAuthenticated()) {
      this.navigate('/login');
      return;
    }

    // ✅ Redirection si déjà connecté
    if (hash === '/login' && auth.isAuthenticated()) {
      this.navigate('/dashboard');
      return;
    }

    // ✅ Cacher toutes les pages
    document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));

    // ✅ Router selon la route
    if (hash === '/') {
      this.renderLanding();
    } else if (hash === '/login') {
      this.renderLogin();
    } else if (hash === '/dashboard') {
      this.renderDashboard();
    } else if (hash === '/dashboard/livres') {
      this.renderBooks();
    } else if (hash === '/dashboard/emprunts') {
      this.renderLoans();
    } else if (hash === '/dashboard/retours') {
      this.renderReturns();
    } else if (hash === '/dashboard/archives') {
      this.renderArchives();
    } else if (hash === '/dashboard/utilisateurs') {
      this.renderUsers();
    } else if (hash === '/dashboard/parametres') {
      this.renderSettings();
    } else {
      // Route inconnue : rediriger vers dashboard
      this.navigate('/dashboard');
    }
  },

  /**
   * ✅ Navigation programmatique
   */
  navigate(path) {
    window.location.hash = path;
  },

  /**
   * ✅ Page d'accueil (Landing)
   */
  renderLanding() {
    const page = document.getElementById('page-landing');
    if (page) page.classList.remove('hidden');
  },

  /**
   * ✅ Page de connexion
   */
  renderLogin() {
    const page = document.getElementById('page-login');
    if (page) page.classList.remove('hidden');
  },

  /**
   * ✅ Layout du dashboard (sidebar + header)
   */
  renderDashboardLayout() {
    const page = document.getElementById('page-dashboard');
    if (page) page.classList.remove('hidden');
    
    this.renderSidebar();
    this.updateUserInfo();
  },

  /**
   * ✅ Page principale du dashboard
   */
  renderDashboard() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Tableau de bord';
    
    if (content) {
      const stats = getStatistics();
      const overdueLoans = getOverdueLoans();
      
      content.innerHTML = `
        <div class="space-y-6">
          <!-- Statistiques -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-card p-6 rounded-lg border border-border">
              <h3 class="text-sm font-medium text-muted-foreground">Livres</h3>
              <div class="text-3xl font-bold text-primary mt-2">${stats.totalBooks}</div>
              <p class="text-sm text-muted-foreground mt-1">${stats.availableBooks} disponible(s)</p>
            </div>
            
            <div class="bg-card p-6 rounded-lg border border-border">
              <h3 class="text-sm font-medium text-muted-foreground">Emprunts actifs</h3>
              <div class="text-3xl font-bold text-primary mt-2">${stats.activeLoans}</div>
              <p class="text-sm text-muted-foreground mt-1">En cours</p>
            </div>
            
            <div class="bg-card p-6 rounded-lg border border-border">
              <h3 class="text-sm font-medium text-muted-foreground">En retard</h3>
              <div class="text-3xl font-bold ${stats.overdueLoans > 0 ? 'text-red-500' : 'text-primary'} mt-2">${stats.overdueLoans}</div>
              <p class="text-sm text-muted-foreground mt-1">À traiter</p>
            </div>
            
            <div class="bg-card p-6 rounded-lg border border-border">
              <h3 class="text-sm font-medium text-muted-foreground">Utilisateurs</h3>
              <div class="text-3xl font-bold text-primary mt-2">${stats.totalUsers}</div>
              <p class="text-sm text-muted-foreground mt-1">${stats.activeUsers} actif(s)</p>
            </div>
          </div>
          
          <!-- Emprunts en retard -->
          ${overdueLoans.length > 0 ? `
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 class="text-lg font-semibold text-red-700 mb-3">⚠️ Emprunts en retard (${overdueLoans.length})</h3>
              <ul class="space-y-2">
                ${overdueLoans.slice(0, 5).map(loan => `
                  <li class="flex justify-between items-center">
                    <span class="text-sm">${loan.bookTitle} - ${loan.userName}</span>
                    <span class="text-xs text-red-600">Retour prévu : ${loan.dueDate}</span>
                  </li>
                `).join('')}
              </ul>
              ${overdueLoans.length > 5 ? `<p class="text-sm text-red-600 mt-2">Et ${overdueLoans.length - 5} autre(s)...</p>` : ''}
            </div>
          ` : ''}
          
          <!-- Bienvenue -->
          <div class="bg-card p-6 rounded-lg border border-border">
            <h2 class="text-2xl font-semibold mb-3">Bienvenue, ${state.user?.name || 'Admin'} !</h2>
            <p class="text-muted-foreground">
              Utilisez le menu latéral pour naviguer entre les différentes sections de la bibliothèque.
            </p>
          </div>
        </div>
      `;
    }
  },

  /**
   * ✅ Section Livres
   */
  renderBooks() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Gestion des livres';
    
    if (content) {
      const books = getFilteredBooks();
      
      content.innerHTML = `
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <input 
              type="text" 
              id="search-books" 
              placeholder="🔍 Rechercher un livre (titre, auteur, ISBN, catégorie)..." 
              class="input w-2/3"
              value="${state.search.books}"
            >
            <button onclick="library.openAddBookModal()" class="btn btn-primary">
              + Ajouter un livre
            </button>
          </div>
          
          ${books.length === 0 ? `
            <div class="text-center py-12 text-muted-foreground">
              <p class="text-lg">Aucun livre trouvé</p>
              <p class="text-sm mt-2">Commencez par ajouter des livres à votre bibliothèque</p>
            </div>
          ` : `
            <div class="space-y-2">
              ${books.map(book => `
                <div class="bg-card p-4 rounded-lg border border-border flex justify-between items-start">
                  <div class="flex-1">
                    <h3 class="font-semibold text-lg">${book.title}</h3>
                    <p class="text-sm text-muted-foreground">Par ${book.author}</p>
                    <div class="flex gap-4 mt-2 text-sm">
                      <span class="text-muted-foreground">📚 ${book.category}</span>
                      <span class="text-muted-foreground">ISBN: ${book.isbn}</span>
                      <span class="font-medium ${book.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}">
                        ${book.availableCopies}/${book.totalCopies} disponible(s)
                      </span>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <button onclick="library.editBook('${book.id}')" class="btn btn-sm btn-secondary">
                      Modifier
                    </button>
                    <button onclick="library.deleteBook('${book.id}')" class="btn btn-sm btn-danger">
                      Archiver
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
      
      // ✅ Attacher l'événement de recherche
      const searchInput = document.getElementById('search-books');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          state.search.books = e.target.value;
          this.renderBooks();
        });
      }
    }
  },

  /**
   * ✅ Section Emprunts
   */
  renderLoans() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Gestion des emprunts';
    
    if (content) {
      const loans = getFilteredLoans();
      
      content.innerHTML = `
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <input 
              type="text" 
              id="search-loans" 
              placeholder="🔍 Rechercher un emprunt (livre, utilisateur, statut)..." 
              class="input w-2/3"
              value="${state.search.loans}"
            >
            <button onclick="library.openAddLoanModal()" class="btn btn-primary">
              + Nouvel emprunt
            </button>
          </div>
          
          ${loans.length === 0 ? `
            <div class="text-center py-12 text-muted-foreground">
              <p class="text-lg">Aucun emprunt trouvé</p>
            </div>
          ` : `
            <div class="space-y-2">
              ${loans.map(loan => {
                const statusColors = {
                  active: 'bg-green-100 text-green-700',
                  overdue: 'bg-red-100 text-red-700',
                  returned: 'bg-gray-100 text-gray-700'
                };
                const statusLabels = {
                  active: 'En cours',
                  overdue: 'En retard',
                  returned: 'Retourné'
                };
                
                return `
                  <div class="bg-card p-4 rounded-lg border border-border">
                    <div class="flex justify-between items-start">
                      <div class="flex-1">
                        <h3 class="font-semibold">${loan.bookTitle}</h3>
                        <p class="text-sm text-muted-foreground mt-1">
                          👤 ${loan.userName}
                        </p>
                        <div class="flex gap-4 mt-2 text-sm">
                          <span class="text-muted-foreground">📅 Emprunté : ${loan.borrowDate}</span>
                          <span class="text-muted-foreground">🔄 Retour prévu : ${loan.dueDate}</span>
                          ${loan.returnDate ? `<span class="text-muted-foreground">✅ Retourné : ${loan.returnDate}</span>` : ''}
                        </div>
                        <span class="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status]}">
                          ${statusLabels[loan.status]}
                        </span>
                      </div>
                      <div class="flex gap-2">
                        ${loan.status === 'active' ? `
                          <button onclick="library.extendLoan('${loan.id}')" class="btn btn-sm btn-secondary">
                            Prolonger
                          </button>
                          <button onclick="library.returnBook('${loan.id}')" class="btn btn-sm btn-primary">
                            Retour
                          </button>
                        ` : loan.status === 'overdue' ? `
                          <button onclick="library.returnBook('${loan.id}')" class="btn btn-sm btn-danger">
                            Retour (en retard)
                          </button>
                        ` : ''}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;
      
      // ✅ Attacher l'événement de recherche
      const searchInput = document.getElementById('search-loans');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          state.search.loans = e.target.value;
          this.renderLoans();
        });
      }
    }
  },

  /**
   * ✅ Section Retours (emprunts actifs)
   */
  renderReturns() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Gestion des retours';
    
    if (content) {
      const activeLoans = getActiveLoans();
      
      content.innerHTML = `
        <div class="space-y-4">
          <input 
            type="text" 
            id="search-returns" 
            placeholder="🔍 Rechercher un livre à retourner..." 
            class="input w-full"
            value="${state.search.returns}"
          >
          
          ${activeLoans.length === 0 ? `
            <div class="text-center py-12 text-muted-foreground">
              <p class="text-lg">✅ Aucun livre à retourner</p>
              <p class="text-sm mt-2">Tous les emprunts sont à jour</p>
            </div>
          ` : `
            <div class="space-y-2">
              ${activeLoans.map(loan => {
                const isOverdue = loan.status === 'overdue';
                
                return `
                  <div class="bg-card p-4 rounded-lg border ${isOverdue ? 'border-red-300 bg-red-50' : 'border-border'}">
                    <div class="flex justify-between items-start">
                      <div class="flex-1">
                        <h3 class="font-semibold ${isOverdue ? 'text-red-700' : ''}">${loan.bookTitle}</h3>
                        <p class="text-sm text-muted-foreground mt-1">
                          👤 ${loan.userName}
                        </p>
                        <div class="flex gap-4 mt-2 text-sm">
                          <span class="text-muted-foreground">📅 Emprunté : ${loan.borrowDate}</span>
                          <span class="${isOverdue ? 'text-red-600 font-medium' : 'text-muted-foreground'}">
                            🔄 Retour prévu : ${loan.dueDate}
                          </span>
                        </div>
                        ${isOverdue ? `
                          <span class="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                            ⚠️ EN RETARD
                          </span>
                        ` : ''}
                      </div>
                      <button onclick="library.returnBook('${loan.id}')" class="btn btn-sm ${isOverdue ? 'btn-danger' : 'btn-primary'}">
                        ${isOverdue ? 'Retour (retard)' : 'Retour'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;
      
      // ✅ Attacher l'événement de recherche
      const searchInput = document.getElementById('search-returns');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          state.search.returns = e.target.value;
          this.renderReturns();
        });
      }
    }
  },

  /**
   * ✅ Section Archives
   */
  renderArchives() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Livres archivés';
    
    if (content) {
      const archivedBooks = getFilteredArchivedBooks();
      
      content.innerHTML = `
        <div class="space-y-4">
          <input 
            type="text" 
            id="search-archives" 
            placeholder="🔍 Rechercher dans les archives..." 
            class="input w-full"
            value="${state.search.archives}"
          >
          
          ${archivedBooks.length === 0 ? `
            <div class="text-center py-12 text-muted-foreground">
              <p class="text-lg">Aucun livre archivé</p>
            </div>
          ` : `
            <div class="space-y-2">
              ${archivedBooks.map(book => `
                <div class="bg-card p-4 rounded-lg border border-border flex justify-between items-center">
                  <div>
                    <h3 class="font-semibold">${book.title}</h3>
                    <p class="text-sm text-muted-foreground">Par ${book.author} • ISBN: ${book.isbn}</p>
                  </div>
                  <button onclick="library.restoreBook('${book.id}')" class="btn btn-sm btn-primary">
                    Restaurer
                  </button>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
      
      // ✅ Attacher l'événement de recherche
      const searchInput = document.getElementById('search-archives');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          state.search.archives = e.target.value;
          this.renderArchives();
        });
      }
    }
  },

  /**
   * ✅ Section Utilisateurs
   */
  renderUsers() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Gestion des utilisateurs';
    
    if (content) {
      const users = getFilteredUsers();
      
      content.innerHTML = `
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <input 
              type="text" 
              id="search-users" 
              placeholder="🔍 Rechercher un utilisateur (nom, email, téléphone)..." 
              class="input w-2/3"
              value="${state.search.users}"
            >
            <button onclick="library.openAddUserModal()" class="btn btn-primary">
              + Ajouter un utilisateur
            </button>
          </div>
          
          ${users.length === 0 ? `
            <div class="text-center py-12 text-muted-foreground">
              <p class="text-lg">Aucun utilisateur trouvé</p>
            </div>
          ` : `
            <div class="space-y-2">
              ${users.map(user => {
                const statusColors = {
                  active: 'bg-green-100 text-green-700',
                  blocked: 'bg-red-100 text-red-700'
                };
                const statusLabels = {
                  active: 'Actif',
                  blocked: 'Bloqué'
                };
                
                return `
                  <div class="bg-card p-4 rounded-lg border border-border">
                    <div class="flex justify-between items-start">
                      <div class="flex-1">
                        <h3 class="font-semibold">${user.name}</h3>
                        <p class="text-sm text-muted-foreground mt-1">
                          📧 ${user.email} • 📱 ${user.phone}
                        </p>
                        <div class="flex gap-3 mt-2">
                          <span class="text-xs px-2 py-1 rounded-full ${user.membershipType === 'Abonné' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}">
                            ${user.membershipType}
                          </span>
                          <span class="text-xs px-2 py-1 rounded-full ${statusColors[user.status]}">
                            ${statusLabels[user.status]}
                          </span>
                          <span class="text-xs text-muted-foreground">
                            Inscrit le ${user.joinDate}
                          </span>
                        </div>
                      </div>
                      <div class="flex gap-2">
                        <button onclick="library.editUser('${user.id}')" class="btn btn-sm btn-secondary">
                          Modifier
                        </button>
                        <button onclick="library.toggleUserStatus('${user.id}')" class="btn btn-sm ${user.status === 'active' ? 'btn-warning' : 'btn-success'}">
                          ${user.status === 'active' ? 'Bloquer' : 'Débloquer'}
                        </button>
                        <button onclick="library.deleteUser('${user.id}')" class="btn btn-sm btn-danger">
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;
      
      // ✅ Attacher l'événement de recherche
      const searchInput = document.getElementById('search-users');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          state.search.users = e.target.value;
          this.renderUsers();
        });
      }
    }
  },

  /**
   * ✅ Section Paramètres
   */
  renderSettings() {
    this.renderDashboardLayout();
    
    const content = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    
    if (title) title.textContent = 'Paramètres';
    
    if (content) {
      content.innerHTML = `
        <div class="space-y-6">
          <div class="bg-card p-6 rounded-lg border border-border">
            <h2 class="text-xl font-semibold mb-4">Règles de la bibliothèque</h2>
            <ul class="space-y-3 text-muted-foreground">
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Durée d'emprunt standard : 2 semaines (modifiable)</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Maximum 5 emprunts simultanés par utilisateur</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Seuls les utilisateurs abonnés peuvent emprunter des livres</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Les retards sont signalés automatiquement</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Les livres abîmés peuvent être archivés</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                <span>Les emprunts peuvent être prolongés si le livre n'est pas en retard</span>
              </li>
            </ul>
          </div>
          
          <div class="bg-card p-6 rounded-lg border border-border">
            <h2 class="text-xl font-semibold mb-4">À propos du système</h2>
            <p class="text-muted-foreground mb-2">
              Système de gestion de bibliothèque - Version 1.0
            </p>
            <p class="text-sm text-muted-foreground">
              Développé pour la Bibliothèque de Grand-Bassam
            </p>
          </div>
        </div>
      `;
    }
  },

  /**
   * ✅ Rendu de la sidebar
   */
  renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    const menuItems = [
      { label: ' Tableau de bord', path: '/dashboard' },
      { label: ' Livres', path: '/dashboard/livres' },
      { label: ' Emprunts', path: '/dashboard/emprunts' },
      { label: ' Retours', path: '/dashboard/retours' },
      { label: ' Archives', path: '/dashboard/archives' },
      { label: ' Utilisateurs', path: '/dashboard/utilisateurs' },
      { label: ' Paramètres', path: '/dashboard/parametres' },
    ];

    const logoutBtn = nav.querySelector('#logout-btn');
    
    // ✅ Garder le bouton de déconnexion et le supprimer temporairement
    const logoutBtnHTML = logoutBtn ? logoutBtn.outerHTML : '';

    nav.innerHTML = menuItems.map(item => {
      const isActive = state.currentRoute === item.path;
      return `
        <a href="#${item.path}" class="block px-4 py-3 rounded-lg transition-colors ${
          isActive 
            ? 'bg-primary text-white font-medium' 
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        }">
          ${item.label}
        </a>
      `;
    }).join('') + logoutBtnHTML;
  },

  /**
   * ✅ Mise à jour des infos utilisateur
   */
  updateUserInfo() {
    const user = auth.getCurrentUser();
    if (user) {
      const userName = document.getElementById('user-name');
      if (userName) userName.textContent = user.email;
    }
  }
};