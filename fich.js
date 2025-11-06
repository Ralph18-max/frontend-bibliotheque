// ============================================
// GESTION D'ÉTAT (State Management)
// ============================================

const state = {
    user: null,
    isAuthenticated: false,
    books: [
        {
            id: '1',
            title: 'Les Misérables',
            author: 'Victor Hugo',
            isbn: '978-2-07-036012-1',
            category: 'Classique',
            status: 'available',
            copies: 3,
        },
        {
            id: '2',
            title: 'L\'Étranger',
            author: 'Albert Camus',
            isbn: '978-2-07-036002-2',
            category: 'Philosophie',
            status: 'borrowed',
            copies: 2,
        },
        {
            id: '3',
            title: 'Le Petit Prince',
            author: 'Antoine de Saint-Exupéry',
            isbn: '978-2-07-061275-8',
            category: 'Jeunesse',
            status: 'available',
            copies: 5,
        },
    ],
    loans: [
        {
            id: '1',
            bookId: '2',
            bookTitle: 'L\'Étranger',
            userId: '1',
            userName: 'Jean Dupont',
            borrowDate: '2024-01-15',
            dueDate: '2024-02-15',
            status: 'active',
        },
        {
            id: '2',
            bookId: '1',
            bookTitle: 'Les Misérables',
            userId: '2',
            userName: 'Marie Martin',
            borrowDate: '2024-01-01',
            dueDate: '2024-01-20',
            status: 'overdue',
        },
    ],
    users: [
        {
            id: '1',
            name: 'Jean Dupont',
            email: 'jean.dupont@email.com',
            phone: '+225 07 12 34 56 78',
            membershipType: 'Étudiant',
            status: 'active',
            joinDate: '2023-09-01',
        },
        {
            id: '2',
            name: 'Marie Martin',
            email: 'marie.martin@email.com',
            phone: '+225 07 98 76 54 32',
            membershipType: 'Travailleur',
            status: 'active',
            joinDate: '2023-10-15',
        },
        {
            id: '3',
            name: 'Pierre Kouassi',
            email: 'pierre.kouassi@email.com',
            phone: '+225 07 11 22 33 44',
            membershipType: 'Élève',
            status: 'blocked',
            joinDate: '2023-11-20',
        },
    ],
    archivedBooks: [],
    currentRoute: '/',
};

// ============================================
// AUTHENTIFICATION
// ============================================

const auth = {
    login(email, password) {
        state.user = {
            id: '1',
            name: 'Admin User',
            email: email,
            role: 'admin',
        };
        state.isAuthenticated = true;
        router.navigate('#/dashboard');
    },
    logout() {
        state.user = null;
        state.isAuthenticated = false;
        router.navigate('#/');
    },
    getCurrentUser() {
        return state.user;
    },
    isAuthenticated() {
        return state.isAuthenticated;
    }
};

// ============================================
// ROUTAGE
// ============================================

const router = {
    routes: {
        '/': 'renderLanding',
        '/login': 'renderLogin',
        '/dashboard': 'renderDashboard',
        '/dashboard/livres': 'renderBooks',
        '/dashboard/emprunts': 'renderLoans',
        '/dashboard/retours': 'renderReturns',
        '/dashboard/archives': 'renderArchives',
        '/dashboard/parametres': 'renderSettings',
        '/dashboard/utilisateurs': 'renderUsers',
        '/dashboard/statistiques': 'renderStatistics',
    },
    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
        this.handleRoute();
    },
    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        state.currentRoute = hash;

        // Protection des routes dashboard
        if (hash.startsWith('/dashboard') && !auth.isAuthenticated()) {
            router.navigate('#/login');
            return;
        }

        // Redirection si déjà connecté
        if (hash === '/login' && auth.isAuthenticated()) {
            router.navigate('#/dashboard');
            return;
        }

        // Masquer toutes les pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });

        // Afficher la page correspondante
        if (hash === '/' || hash === '') {
            this.renderLanding();
        } else if (hash === '/login') {
            this.renderLogin();
        } else if (hash.startsWith('/dashboard')) {
            this.renderDashboardLayout();
            const routeHandler = this.routes[hash];
            if (routeHandler && this[routeHandler]) {
                this[routeHandler]();
            } else {
                this.renderDashboard(); // Page par défaut
            }
        }
    },
    navigate(path) {
        window.location.hash = path;
    },
    renderLanding() {
        document.getElementById('page-landing').classList.remove('hidden');
        this.renderFeatures();
    },
    renderLogin() {
        document.getElementById('page-login').classList.remove('hidden');
    },
    renderDashboardLayout() {
        document.getElementById('page-dashboard').classList.remove('hidden');
        this.renderSidebar();
        this.updateUserMenu();
    },
    renderDashboard() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getDashboardHTML();
        document.getElementById('dashboard-title').textContent = 'Tableau de bord';
    },
    renderBooks() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getBooksHTML();
        document.getElementById('dashboard-title').textContent = 'Gestion des livres';
        this.attachBooksEvents();
    },
    renderLoans() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getLoansHTML();
        document.getElementById('dashboard-title').textContent = 'Gestion des emprunts';
        this.attachLoansEvents();
    },
    renderReturns() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getReturnsHTML();
        document.getElementById('dashboard-title').textContent = 'Gestion des retours';
        this.attachReturnsEvents();
    },
    renderArchives() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getArchivesHTML();
        document.getElementById('dashboard-title').textContent = 'Archives';
        this.attachArchivesEvents();
    },
    renderSettings() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getSettingsHTML();
        document.getElementById('dashboard-title').textContent = 'Paramètres';
        this.attachSettingsEvents();
    },
    renderUsers() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getUsersHTML();
        document.getElementById('dashboard-title').textContent = 'Gestion des utilisateurs';
        this.attachUsersEvents();
    },
    renderStatistics() {
        this.renderDashboardLayout();
        const content = document.getElementById('dashboard-content');
        content.innerHTML = this.getStatisticsHTML();
        document.getElementById('dashboard-title').textContent = 'Statistiques';
    },
    renderFeatures() {
        const features = [
            {
                icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
                title: 'Gestion du catalogue',
                description: 'Ajoutez, modifiez et organisez votre collection de livres avec une interface intuitive et rapide.',
            },
            {
                icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
                title: 'Suivi des emprunts',
                description: 'Gérez les emprunts et retours en temps réel avec notifications automatiques de retard.',
            },
            {
                icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
                title: 'Gestion des membres',
                description: 'Administrez les abonnements, suivez les utilisateurs et gérez les différents types de membres.',
            },
            {
                icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
                title: 'Rapports détaillés',
                description: 'Accédez à des statistiques complètes sur l\'activité de votre bibliothèque.',
            },
            {
                icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
                title: 'Notifications automatiques',
                description: 'Système de rappels par email et SMS pour les retours et les retards.',
            },
            {
                icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
                title: 'Sécurisé et fiable',
                description: 'Vos données sont protégées avec un système d\'authentification sécurisé.',
            },
        ];

        const grid = document.getElementById('features-grid');
        if (grid) {
            grid.innerHTML = features.map(feature => `
                <div class="card p-6 lg:p-8 bg-card border-border hover-border-primary transition-colors">
                    <div class="flex flex-col items-start gap-4">
                        <div class="p-3 bg-accent rounded-lg">
                            <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="${feature.icon}"/>
                            </svg>
                        </div>
                        <h3 class="text-xl font-semibold text-card-foreground">${feature.title}</h3>
                        <p class="text-muted-foreground leading-relaxed">${feature.description}</p>
                    </div>
                </div>
            `).join('');
        }
    },
    renderSidebar() {
        const nav = document.getElementById('sidebar-nav');
        const menuItems = [
            { icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Dashboard', path: '/dashboard' },
            { icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253', label: 'Livres', path: '/dashboard/livres' },
            { icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', label: 'Emprunts', path: '/dashboard/emprunts' },
            { icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15', label: 'Retours', path: '/dashboard/retours' },
            { icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4', label: 'Archives', path: '/dashboard/archives' },
            { icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z', label: 'Paramètres', path: '/dashboard/parametres' },
        ];

        nav.innerHTML = menuItems.map(item => {
            const isActive = state.currentRoute === item.path;
            return `
                <a href="#${item.path}" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                    isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-muted-foreground hover-bg-accent hover-text-accent-foreground'
                }">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="${item.icon}"/>
                    </svg>
                    <span class="font-normal">${item.label}</span>
                </a>
            `;
        }).join('');
    },
    updateUserMenu() {
        const user = auth.getCurrentUser();
        if (user) {
            const avatar = document.getElementById('user-avatar');
            const userName = document.getElementById('user-name');
            if (avatar) avatar.textContent = user.name.charAt(0).toUpperCase();
            if (userName) userName.textContent = user.name;
        }
    },
    getDashboardHTML() {
        return `
            <div class="space-y-8">
                <div>
                    <h2 class="text-2xl font-semibold text-foreground mb-6">Vue d'ensemble</h2>
                    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        ${this.getStatsCardsHTML()}
                    </div>
                </div>
                <div class="grid lg:grid-cols-2 gap-6">
                    ${this.getChartsHTML()}
                </div>
            </div>
        `;
    },
    getStatsCardsHTML() {
        const stats = [
            { title: 'Total des livres', value: '3,247', trend: '+12% ce mois', trendUp: true },
            { title: 'Emprunts actifs', value: '156', trend: '+8% ce mois', trendUp: true },
            { title: 'Retards', value: '23', trend: '-5% ce mois', trendUp: true },
            { title: 'Utilisateurs actifs', value: '892', trend: '+15% ce mois', trendUp: true },
        ];

        return stats.map(stat => `
            <div class="card p-6 bg-card border-border">
                <div class="flex items-start justify-between">
                    <div class="space-y-2">
                        <p class="text-sm text-muted-foreground">${stat.title}</p>
                        <p class="text-3xl font-semibold text-card-foreground">${stat.value}</p>
                        <p class="text-sm ${stat.trendUp ? 'text-success' : 'text-warning'}">${stat.trend}</p>
                    </div>
                    <div class="p-3 bg-accent rounded-lg">
                        <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                        </svg>
                    </div>
                </div>
            </div>
        `).join('');
    },
    getChartsHTML() {
        return `
            <div class="card p-6 bg-card border-border">
                <h3 class="text-lg font-semibold text-card-foreground mb-4">
                    Emprunts et retours mensuels
                </h3>
                <div class="chart-container">
                    <canvas id="loansChart"></canvas>
                </div>
            </div>
            <div class="card p-6 bg-card border-border">
                <h3 class="text-lg font-semibold text-card-foreground mb-4">
                    Livres par catégorie
                </h3>
                <div class="chart-container">
                    <canvas id="categoryChart"></canvas>
                </div>
            </div>
        `;
    },
    getBooksHTML() {
        return `
            <div class="space-y-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 class="text-2xl font-semibold text-foreground">Gestion des livres</h2>
                    <button onclick="library.openAddBookModal()" class="btn btn-primary rounded-full">
                        <svg class="mr-2 w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/>
                        </svg>
                        Ajouter un livre
                    </button>
                </div>
                <div class="card p-6 bg-card border-border">
                    <div class="mb-6">
                        <div class="relative">
                            <svg class="absolute left-3 top-1/2 transform w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                            </svg>
                            <input id="book-search" type="text" placeholder="Rechercher par titre, auteur ou ISBN..." class="input pl-10">
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead>
                                <tr class="border-b border-border">
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Titre</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Auteur</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">ISBN</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Catégorie</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Statut</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Exemplaires</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="books-table-body">
                                ${this.renderBooksTable()}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },
    renderBooksTable() {
        return state.books.map(book => {
            const statusLabel = this.getBookStatusLabel(book.status);
            const statusColor = this.getBookStatusColor(book.status);
            return `
                <tr class="border-b border-border hover-bg-accent transition-colors">
                    <td class="py-3 px-4 text-card-foreground">${book.title}</td>
                    <td class="py-3 px-4 text-muted-foreground">${book.author}</td>
                    <td class="py-3 px-4 text-muted-foreground">${book.isbn}</td>
                    <td class="py-3 px-4 text-muted-foreground">${book.category}</td>
                    <td class="py-3 px-4">
                        <span class="font-medium ${statusColor}">${statusLabel}</span>
                    </td>
                    <td class="py-3 px-4 text-muted-foreground">${book.copies}</td>
                    <td class="py-3 px-4">
                        <div class="flex gap-2">
                            <button onclick="library.editBook('${book.id}')" class="btn btn-ghost bg-transparent text-primary hover-bg-accent hover-text-accent-foreground">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                </svg>
                            </button>
                            <button onclick="library.deleteBook('${book.id}')" class="btn btn-ghost bg-transparent text-destructive hover-bg-accent hover-text-destructive">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                </svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    getBookStatusLabel(status) {
        const labels = {
            'available': 'Disponible',
            'borrowed': 'Emprunté',
            'reserved': 'Réservé',
        };
        return labels[status] || status;
    },
    getBookStatusColor(status) {
        const colors = {
            'available': 'text-success',
            'borrowed': 'text-warning',
            'reserved': 'text-primary',
        };
        return colors[status] || 'text-muted-foreground';
    },
    getLoansHTML() {
        const activeLoans = state.loans.filter(l => l.status === 'active').length;
        const overdueLoans = state.loans.filter(l => l.status === 'overdue').length;
        const today = new Date().toISOString().split('T')[0];
        const todayDue = state.loans.filter(l => l.dueDate === today && l.status === 'active').length;

        return `
            <div class="space-y-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 class="text-2xl font-semibold text-foreground">Gestion des emprunts</h2>
                    <button onclick="library.openAddLoanModal()" class="btn btn-primary rounded-full">
                        <svg class="mr-2 w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/>
                        </svg>
                        Nouvel emprunt
                    </button>
                </div>
                <div class="grid sm:grid-cols-3 gap-4">
                    <div class="card p-4 bg-card border-border">
                        <div class="flex items-center gap-3">
                            <div class="p-2 bg-accent rounded-lg">
                                <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                            </div>
                            <div>
                                <p class="text-sm text-muted-foreground">Emprunts actifs</p>
                                <p class="text-2xl font-semibold text-card-foreground">${activeLoans}</p>
                            </div>
                        </div>
                    </div>
                    <div class="card p-4 bg-card border-border">
                        <div class="flex items-center gap-3">
                            <div class="p-2 bg-accent rounded-lg">
                                <svg class="w-5 h-5 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                                </svg>
                            </div>
                            <div>
                                <p class="text-sm text-muted-foreground">En retard</p>
                                <p class="text-2xl font-semibold text-card-foreground">${overdueLoans}</p>
                            </div>
                        </div>
                    </div>
                    <div class="card p-4 bg-card border-border">
                        <div class="flex items-center gap-3">
                            <div class="p-2 bg-accent rounded-lg">
                                <svg class="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                            </div>
                            <div>
                                <p class="text-sm text-muted-foreground">À rendre aujourd'hui</p>
                                <p class="text-2xl font-semibold text-card-foreground">${todayDue}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="card p-6 bg-card border-border">
                    <div class="tabs">
                        <div class="tabs-list">
                            <button class="tab-trigger active" data-tab="all">Tous</button>
                            <button class="tab-trigger" data-tab="overdue">Retards</button>
                            <button class="tab-trigger" data-tab="today">À rendre aujourd'hui</button>
                        </div>
                        <div class="tab-content">
                            <div id="loans-table-container">
                                ${this.renderLoansTable()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    renderLoansTable(filter = 'all') {
        let displayLoans = state.loans;
        if (filter === 'overdue') {
            displayLoans = state.loans.filter(l => l.status === 'overdue');
        } else if (filter === 'today') {
            const today = new Date().toISOString().split('T')[0];
            displayLoans = state.loans.filter(l => l.dueDate === today && l.status === 'active');
        }

        if (displayLoans.length === 0) {
            return '<div class="text-center py-12"><p class="text-muted-foreground">Aucun emprunt trouvé</p></div>';
        }

        return `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-left py-3 px-4 text-card-foreground font-semibold">Livre</th>
                            <th class="text-left py-3 px-4 text-card-foreground font-semibold">Emprunteur</th>
                            <th class="text-left py-3 px-4 text-card-foreground font-semibold">Date d'emprunt</th>
                            <th class="text-left py-3 px-4 text-card-foreground font-semibold">Date de retour</th>
                            <th class="text-left py-3 px-4 text-card-foreground font-semibold">Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${displayLoans.map(loan => {
                            const statusLabel = this.getLoanStatusLabel(loan.status);
                            const statusColor = this.getLoanStatusColor(loan.status);
                            return `
                                <tr class="border-b border-border hover-bg-accent transition-colors">
                                    <td class="py-3 px-4 text-card-foreground">${loan.bookTitle}</td>
                                    <td class="py-3 px-4 text-muted-foreground">${loan.userName}</td>
                                    <td class="py-3 px-4 text-muted-foreground">${new Date(loan.borrowDate).toLocaleDateString('fr-FR')}</td>
                                    <td class="py-3 px-4 text-muted-foreground">${new Date(loan.dueDate).toLocaleDateString('fr-FR')}</td>
                                    <td class="py-3 px-4">
                                        <span class="font-medium ${statusColor}">${statusLabel}</span>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },
    getLoanStatusLabel(status) {
        const labels = {
            'active': 'En cours',
            'overdue': 'En retard',
            'returned': 'Retourné',
        };
        return labels[status] || status;
    },
    getLoanStatusColor(status) {
        const colors = {
            'active': 'text-primary',
            'overdue': 'text-destructive',
            'returned': 'text-success',
        };
        return colors[status] || 'text-muted-foreground';
    },
    getReturnsHTML() {
        return `
            <div class="space-y-6">
                <div>
                    <h2 class="text-2xl font-semibold text-foreground mb-2">Gestion des retours</h2>
                    <p class="text-muted-foreground">Recherchez et validez les retours de livres</p>
                </div>
                <div class="card p-6 bg-card border-border">
                    <div class="space-y-6">
                        <div class="space-y-2">
                            <label class="text-card-foreground">Rechercher un emprunt</label>
                            <div class="relative">
                                <svg class="absolute left-3 top-1/2 transform w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                </svg>
                                <input id="return-search" type="text" placeholder="Titre du livre, nom de l'emprunteur ou ID..." class="input pl-10">
                            </div>
                        </div>
                        <div id="return-results"></div>
                        <div id="return-empty" class="text-center py-12">
                            <svg class="w-12 h-12 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                            </svg>
                            <p class="text-muted-foreground">Utilisez la barre de recherche pour trouver un emprunt</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    getArchivesHTML() {
        return `
            <div class="space-y-6">
                <div>
                    <h2 class="text-2xl font-semibold text-foreground">Archives</h2>
                    <p class="text-muted-foreground mt-1">${state.archivedBooks.length} livre(s) archivé(s)</p>
                </div>
                <div class="card p-6 bg-card border-border">
                    ${state.archivedBooks.length === 0 ? `
                        <div class="text-center py-12">
                            <svg class="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/>
                            </svg>
                            <p class="text-muted-foreground text-lg">Aucun livre archivé</p>
                            <p class="text-muted-foreground text-sm mt-2">Les livres supprimés apparaîtront ici</p>
                        </div>
                    ` : `
                        <div class="mb-6">
                            <div class="relative">
                                <svg class="absolute left-3 top-1/2 transform w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                </svg>
                                <input id="archive-search" type="text" placeholder="Rechercher par titre, auteur ou ISBN..." class="input pl-10">
                            </div>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="border-b border-border">
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">Titre</th>
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">Auteur</th>
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">ISBN</th>
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">Catégorie</th>
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">Exemplaires</th>
                                        <th class="text-left py-3 px-4 text-card-foreground font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${state.archivedBooks.map(book => `
                                        <tr class="border-b border-border hover-bg-accent transition-colors">
                                            <td class="py-3 px-4 text-card-foreground">${book.title}</td>
                                            <td class="py-3 px-4 text-muted-foreground">${book.author}</td>
                                            <td class="py-3 px-4 text-muted-foreground">${book.isbn}</td>
                                            <td class="py-3 px-4 text-muted-foreground">${book.category}</td>
                                            <td class="py-3 px-4 text-muted-foreground">${book.copies}</td>
                                            <td class="py-3 px-4">
                                                <button onclick="library.restoreBook('${book.id}')" class="btn btn-ghost bg-transparent text-success hover-bg-accent hover-text-success">
                                                    <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                                                    </svg>
                                                    Restaurer
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        `;
    },
    getSettingsHTML() {
        return `
            <div class="space-y-6">
                <div>
                    <h2 class="text-2xl font-semibold text-foreground mb-2">Paramètres</h2>
                    <p class="text-muted-foreground">Gérez les paramètres de votre bibliothèque</p>
                </div>
                <div class="card p-6 bg-card border-border">
                    <div class="space-y-6">
                        <div>
                            <h3 class="text-lg font-semibold text-card-foreground mb-4">Informations générales</h3>
                            <div class="space-y-4">
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Nom de la bibliothèque</label>
                                    <input id="setting-library-name" type="text" value="Bibliothèque de Grand-Bassam" class="input w-full">
                                </div>
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Email</label>
                                    <input id="setting-email" type="email" value="contact@bibliotheque-gb.ci" class="input w-full">
                                </div>
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Téléphone</label>
                                    <input id="setting-phone" type="text" value="+225 27 21 12 34 56" class="input w-full">
                                </div>
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Adresse</label>
                                    <input id="setting-address" type="text" value="Avenue de la République, Grand-Bassam" class="input w-full">
                                </div>
                            </div>
                        </div>
                        <div class="separator"></div>
                        <div>
                            <h3 class="text-lg font-semibold text-card-foreground mb-4">Règles d'emprunt</h3>
                            <div class="space-y-4">
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Durée d'emprunt (jours)</label>
                                    <input id="setting-loan-duration" type="number" value="14" class="input w-full">
                                </div>
                                <div class="space-y-2">
                                    <label class="text-card-foreground">Nombre maximum d'emprunts simultanés</label>
                                    <input id="setting-max-loans" type="number" value="5" class="input w-full">
                                </div>
                            </div>
                        </div>
                        <div class="separator"></div>
                        <div>
                            <h3 class="text-lg font-semibold text-card-foreground mb-4">Notifications</h3>
                            <div class="space-y-4">
                                <div class="flex items-center justify-between">
                                    <div class="space-y-0.5">
                                        <label class="text-card-foreground">Notifications par email</label>
                                        <p class="text-sm text-muted-foreground">Recevoir des notifications par email</p>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="setting-email-notifications" checked>
                                        <span class="switch-slider"></span>
                                    </label>
                                </div>
                                <div class="flex items-center justify-between">
                                    <div class="space-y-0.5">
                                        <label class="text-card-foreground">Notifications par SMS</label>
                                        <p class="text-sm text-muted-foreground">Recevoir des notifications par SMS</p>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="setting-sms-notifications">
                                        <span class="switch-slider"></span>
                                    </label>
                                </div>
                                <div class="flex items-center justify-between">
                                    <div class="space-y-0.5">
                                        <label class="text-card-foreground">Rappels de retard</label>
                                        <p class="text-sm text-muted-foreground">Envoyer des rappels automatiques pour les retards</p>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="setting-overdue-reminders" checked>
                                        <span class="switch-slider"></span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="pt-4">
                            <button onclick="library.saveSettings()" class="btn btn-primary rounded-full px-8">
                                Enregistrer les modifications
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    getUsersHTML() {
        return `
            <div class="space-y-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 class="text-2xl font-semibold text-foreground">Gestion des utilisateurs</h2>
                    <button onclick="library.openAddUserModal()" class="btn btn-primary rounded-full">
                        <svg class="mr-2 w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/>
                        </svg>
                        Ajouter utilisateur
                    </button>
                </div>
                <div class="card p-6 bg-card border-border">
                    <div class="mb-6">
                        <div class="relative">
                            <svg class="absolute left-3 top-1/2 transform w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                            </svg>
                            <input id="user-search" type="text" placeholder="Rechercher par nom, email ou téléphone..." class="input pl-10">
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead>
                                <tr class="border-b border-border">
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Nom</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Email</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Téléphone</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Type</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Statut</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Date d'inscription</th>
                                    <th class="text-left py-3 px-4 text-card-foreground font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="users-table-body">
                                ${this.renderUsersTable()}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },
    renderUsersTable() {
        return state.users.map(user => {
            const statusLabel = this.getUserStatusLabel(user.status);
            const statusColor = this.getUserStatusColor(user.status);
            return `
                <tr class="border-b border-border hover-bg-accent transition-colors">
                    <td class="py-3 px-4 text-card-foreground">${user.name}</td>
                    <td class="py-3 px-4 text-muted-foreground">${user.email}</td>
                    <td class="py-3 px-4 text-muted-foreground">${user.phone}</td>
                    <td class="py-3 px-4 text-muted-foreground">${user.membershipType}</td>
                    <td class="py-3 px-4">
                        <span class="badge ${statusColor}">${statusLabel}</span>
                    </td>
                    <td class="py-3 px-4 text-muted-foreground">${new Date(user.joinDate).toLocaleDateString('fr-FR')}</td>
                    <td class="py-3 px-4">
                        <button onclick="library.editUser('${user.id}')" class="btn btn-ghost bg-transparent text-primary hover-bg-accent hover-text-accent-foreground">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                            </svg>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    getUserStatusLabel(status) {
        const labels = {
            'active': 'Actif',
            'blocked': 'Bloqué',
            'pending': 'En attente',
        };
        return labels[status] || status;
    },
    getUserStatusColor(status) {
        const colors = {
            'active': 'bg-success text-success-foreground',
            'blocked': 'bg-destructive text-destructive-foreground',
            'pending': 'bg-warning text-warning-foreground',
        };
        return colors[status] || 'bg-muted text-muted-foreground';
    },
    getStatisticsHTML() {
        return `
            <div class="space-y-6">
                <div>
                    <h2 class="text-2xl font-semibold text-foreground mb-2">Statistiques</h2>
                    <p class="text-muted-foreground">Analyse détaillée de l'activité de la bibliothèque</p>
                </div>
                <div class="grid lg:grid-cols-2 gap-6">
                    <div class="card p-6 bg-card border-border">
                        <h3 class="text-lg font-semibold text-card-foreground mb-4">
                            Indicateurs clés
                        </h3>
                        <div class="space-y-4">
                            <div class="flex justify-between items-center p-4 bg-accent rounded-lg">
                                <span class="text-muted-foreground">Taux d'occupation</span>
                                <span class="text-2xl font-semibold text-card-foreground">78%</span>
                            </div>
                            <div class="flex justify-between items-center p-4 bg-accent rounded-lg">
                                <span class="text-muted-foreground">Durée moyenne d'emprunt</span>
                                <span class="text-2xl font-semibold text-card-foreground">18 jours</span>
                            </div>
                            <div class="flex justify-between items-center p-4 bg-accent rounded-lg">
                                <span class="text-muted-foreground">Taux de retard</span>
                                <span class="text-2xl font-semibold text-card-foreground">12%</span>
                            </div>
                            <div class="flex justify-between items-center p-4 bg-accent rounded-lg">
                                <span class="text-muted-foreground">Satisfaction moyenne</span>
                                <span class="text-2xl font-semibold text-card-foreground">4.6/5</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    attachBooksEvents() {
        const searchInput = document.getElementById('book-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('#books-table-body tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
    },
    attachLoansEvents() {
        const tabs = document.querySelectorAll('.tab-trigger');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const filter = tab.dataset.tab;
                document.getElementById('loans-table-container').innerHTML = this.renderLoansTable(filter);
            });
        });
    },
    attachReturnsEvents() {
        const searchInput = document.getElementById('return-search');
        const resultsDiv = document.getElementById('return-results');
        const emptyDiv = document.getElementById('return-empty');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                if (term) {
                    const activeLoans = state.loans.filter(l => 
                        (l.status === 'active' || l.status === 'overdue') &&
                        (l.bookTitle.toLowerCase().includes(term) || 
                         l.userName.toLowerCase().includes(term) || 
                         l.id.includes(term))
                    );
                    
                    if (activeLoans.length > 0) {
                        emptyDiv.style.display = 'none';
                        resultsDiv.innerHTML = `
                            <div class="space-y-3">
                                ${activeLoans.map(loan => `
                                    <div class="card p-4 bg-background border-border cursor-pointer hover-border-primary transition-colors" onclick="library.selectLoan('${loan.id}')">
                                        <div class="flex justify-between items-start">
                                            <div class="space-y-1">
                                                <h3 class="font-semibold text-card-foreground">${loan.bookTitle}</h3>
                                                <p class="text-sm text-muted-foreground">Emprunteur: ${loan.userName}</p>
                                                <p class="text-sm text-muted-foreground">
                                                    Date de retour prévue: ${new Date(loan.dueDate).toLocaleDateString('fr-FR')}
                                                </p>
                                                ${loan.status === 'overdue' ? '<p class="text-sm text-destructive font-medium">En retard</p>' : ''}
                                            </div>
                                            <button id="return-btn-${loan.id}" onclick="event.stopPropagation(); library.returnBook('${loan.id}')" class="btn btn-success hidden rounded-full">
                                                <svg class="mr-2 w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7"/>
                                                </svg>
                                                Valider retour
                                            </button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        `;
                    } else {
                        emptyDiv.style.display = 'none';
                        resultsDiv.innerHTML = '<div class="text-center py-8"><p class="text-muted-foreground">Aucun emprunt trouvé</p></div>';
                    }
                } else {
                    emptyDiv.style.display = 'block';
                    resultsDiv.innerHTML = '';
                }
            });
        }
    },
    attachArchivesEvents() {
        const searchInput = document.getElementById('archive-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('tbody tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
    },
    attachSettingsEvents() {
        // Settings are saved via onclick handler
    },
    attachUsersEvents() {
        const searchInput = document.getElementById('user-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('#users-table-body tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
    }
};

// ============================================
// GESTION DE LA BIBLIOTHÈQUE
// ============================================

const library = {
    openAddBookModal() {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-content');
        content.innerHTML = `
            <div class="p-6">
                <h2 class="text-xl font-semibold text-card-foreground mb-4">Ajouter un nouveau livre</h2>
                <form id="add-book-form" class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-card-foreground">Titre</label>
                        <input id="book-title" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Auteur</label>
                        <input id="book-author" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">ISBN</label>
                        <input id="book-isbn" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Catégorie</label>
                        <input id="book-category" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Nombre d'exemplaires</label>
                        <input id="book-copies" type="number" min="1" value="1" required class="input w-full">
                    </div>
                    <div class="flex gap-2 pt-4">
                        <button type="submit" class="btn btn-primary rounded-full flex-1">Ajouter</button>
                        <button type="button" onclick="modal.close()" class="btn btn-ghost rounded-full">Annuler</button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');
        
        document.getElementById('add-book-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const book = {
                id: Date.now().toString(),
                title: document.getElementById('book-title').value,
                author: document.getElementById('book-author').value,
                isbn: document.getElementById('book-isbn').value,
                category: document.getElementById('book-category').value,
                status: 'available',
                copies: parseInt(document.getElementById('book-copies').value),
            };
            state.books.push(book);
            modal.close();
            router.renderBooks();
            toast.show('Livre ajouté', 'Le livre a été ajouté avec succès.');
        });
    },
    editBook(id) {
        const book = state.books.find(b => b.id === id);
        if (!book) return;
        // Similar modal to add book
        toast.show('Fonctionnalité en développement', 'L\'édition sera disponible prochainement.');
    },
    deleteBook(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
            const book = state.books.find(b => b.id === id);
            if (book) {
                state.archivedBooks.push({ ...book, status: 'archived' });
                state.books = state.books.filter(b => b.id !== id);
                router.renderBooks();
                toast.show('Livre supprimé', 'Le livre a été archivé.');
            }
        }
    },
    restoreBook(id) {
        const book = state.archivedBooks.find(b => b.id === id);
        if (book) {
            state.books.push({ ...book, status: 'available' });
            state.archivedBooks = state.archivedBooks.filter(b => b.id !== id);
            router.renderArchives();
            toast.show('Livre restauré', 'Le livre a été restauré avec succès.');
        }
    },
    returnBook(loanId) {
        const loan = state.loans.find(l => l.id === loanId);
        if (loan) {
            loan.status = 'returned';
            const book = state.books.find(b => b.id === loan.bookId);
            if (book) {
                book.status = 'available';
            }
            router.renderReturns();
            toast.show('Retour validé', 'Le livre a été retourné avec succès.');
        }
    },
    selectLoan(loanId) {
        const btn = document.getElementById(`return-btn-${loanId}`);
        if (btn) {
            btn.classList.remove('hidden');
        }
    },
    openAddLoanModal() {
        toast.show('Fonctionnalité en développement', 'L\'ajout d\'emprunt sera disponible prochainement.');
    },
    openAddUserModal() {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-content');
        content.innerHTML = `
            <div class="p-6">
                <h2 class="text-xl font-semibold text-card-foreground mb-4">Ajouter un nouvel utilisateur</h2>
                <form id="add-user-form" class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-card-foreground">Nom complet</label>
                        <input id="user-name" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Email</label>
                        <input id="user-email" type="email" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Téléphone</label>
                        <input id="user-phone" type="text" required class="input w-full">
                    </div>
                    <div class="space-y-2">
                        <label class="text-card-foreground">Type d'abonnement</label>
                        <select id="user-membership" class="input w-full">
                            <option value="Élève">Élève</option>
                            <option value="Étudiant" selected>Étudiant</option>
                            <option value="Travailleur">Travailleur</option>
                        </select>
                    </div>
                    <div class="flex gap-2 pt-4">
                        <button type="submit" class="btn btn-primary rounded-full flex-1">Ajouter</button>
                        <button type="button" onclick="modal.close()" class="btn btn-ghost rounded-full">Annuler</button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');
        
        document.getElementById('add-user-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const user = {
                id: Date.now().toString(),
                name: document.getElementById('user-name').value,
                email: document.getElementById('user-email').value,
                phone: document.getElementById('user-phone').value,
                membershipType: document.getElementById('user-membership').value,
                status: 'active',
                joinDate: new Date().toISOString().split('T')[0],
            };
            state.users.push(user);
            modal.close();
            router.renderUsers();
            toast.show('Utilisateur ajouté', 'L\'utilisateur a été ajouté avec succès.');
        });
    },
    editUser(id) {
        toast.show('Fonctionnalité en développement', 'L\'édition sera disponible prochainement.');
    },
    saveSettings() {
        toast.show('Paramètres enregistrés', 'Vos modifications ont été enregistrées avec succès.');
    }
};

// ============================================
// MODAL
// ============================================

const modal = {
    close() {
        document.getElementById('modal-overlay').classList.add('hidden');
    },
    open(content) {
        document.getElementById('modal-content').innerHTML = content;
        document.getElementById('modal-overlay').classList.remove('hidden');
    }
};

// Fermer modal en cliquant sur l'overlay
document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') {
        modal.close();
    }
});

// ============================================
// TOAST
// ============================================

const toast = {
    show(title, description = '') {
        const container = document.getElementById('toast-container');
        const toastDiv = document.createElement('div');
        toastDiv.className = 'toast';
        toastDiv.innerHTML = `
            <div class="toast-title">${title}</div>
            ${description ? `<div class="toast-description">${description}</div>` : ''}
        `;
        container.appendChild(toastDiv);
        
        setTimeout(() => {
            toastDiv.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toastDiv.remove(), 300);
        }, 3000);
    }
};

// ============================================
// MENU MOBILE
// ============================================

document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    const menu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    const closeIcon = document.getElementById('close-icon');
    
    if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
        menuIcon.classList.add('hidden');
        closeIcon.classList.remove('hidden');
    } else {
        menu.classList.add('hidden');
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
    }
});

// ============================================
// DROPDOWN USER MENU
// ============================================

document.getElementById('user-menu-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = document.getElementById('user-menu');
    menu.classList.toggle('hidden');
});

document.addEventListener('click', () => {
    const menu = document.getElementById('user-menu');
    if (menu) menu.classList.add('hidden');
});

// ============================================
// FORMULAIRE DE CONNEXION
// ============================================

document.getElementById('login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    auth.login(email, password);
});

// ============================================
// INITIALISATION
// ============================================

router.init();

