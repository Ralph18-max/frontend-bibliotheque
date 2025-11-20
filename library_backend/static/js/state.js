// state.js
// Gestion d'état globale de la bibliothèque - VERSION COMPLÈTE

export const state = {
  // Utilisateur connecté
  user: null,
  isAuthenticated: false,

  // Configuration
  config: {
    maxLoans: 2, // Maximum 2 livres par personne
    loanDuration: 14, // 2 semaines en jours
    subscriptionFees: {
      'Élève': 500,
      'Étudiant': 2000,
      'Autre': 3000
    }
  },

  // Catégories de livres
  bookCategories: {
    mainCategories: ['Jeune', 'Adulte'],
    detailedCategories: [
      'Album',
      'Littérature',
      'Mathématiques',
      'Anglais',
      'Parascolaire',
      'Physique / Chimie',
      'Géographie / Histoire',
      'Arts et Loisirs',
      'Documentaire',
      'Atlas',
      'Médecine',
      'Science / Technique',
      'Sciences sociales',
      'SVT',
      'Littérature jeunesse',
      'Contes et légendes',
      'Bandes dessinées',
      'Informatique',
      'Généralités',
      'Philosophie / Religion',
      'Littérature française',
      'Sciences sociales Afrique',
      'Littérature négro-africaine',
      'Théâtre',
      'Romans',
      'Usuel',
      'Encyclopédies'
    ]
  },

  // Liste des livres
  books: [
    {
      id: '1',
      mainCategory: 'Adulte', // Jeune ou Adulte
      detailedCategory: 'Romans',
      inventoryNumber: 'INV-001',
      entryDate: '2024-01-15',
      authorFirstName: 'Victor',
      authorLastName: 'Hugo',
      title: 'Les Misérables',
      placeOfPublication: 'Paris',
      publisher: 'Gallimard',
      publicationDate: '2020',
      numberOfVolumes: 2,
      rating: 'ROM-001',
      observation: 'Bon état',
      totalCopies: 3,
      availableCopies: 3,
    }
  ],

  // Liste des utilisateurs
  users: [
    {
      id: 'USR-001',
      lastName: 'Dupont',
      firstName: 'Jean',
      profession: 'Élève', // Élève, Étudiant, Autre
      visitDate: '2024-01-15',
      gender: 'M', // M ou F
      phone: '+2250712345678',
      isSubscribed: true, // Abonné ou non
      subscriptionFee: 500,
      subscriptionDate: '2024-01-15',
      subscriptionExpiry: '2024-12-31',
      photo: null, // Base64 de la photo (obligatoire si abonné)
      status: 'active', // active / blocked
      joinDate: '2024-01-15',
    }
  ],

  // Liste des emprunts
  loans: [
    {
      id: 'LOAN-001',
      bookId: '1',
      bookTitle: 'Les Misérables',
      userId: 'USR-001',
      userName: 'Jean Dupont',
      borrowDate: '2024-01-15',
      dueDate: '2024-01-29', // 2 semaines
      returnDate: null,
      status: 'active', // active / returned / overdue
      reminderSent: false, // SMS de rappel envoyé
    }
  ],

  // Suivi de la fréquentation
  visits: [
    {
      id: 'VISIT-001',
      userId: 'USR-001',
      userName: 'Jean Dupont',
      date: '2024-01-15',
      time: '09:30',
      reason: 'Lecture sur place', // Lecture, Emprunt, Recherche, Autre
    }
  ],

  // Livres archivés
  archivedBooks: [],

  // Barres de recherche
  search: {
    books: '',
    loans: '',
    users: '',
    returns: '',
    archives: '',
    visits: '',
  },

  // Route actuelle
  currentRoute: '/',
};

/**
 * ✅ Fonction pour mettre à jour le statut "overdue"
 */
export function updateOverdueLoans() {
  const today = new Date();
  state.loans.forEach(loan => {
    if (loan.status === 'active') {
      const dueDate = new Date(loan.dueDate);
      if (today > dueDate) {
        loan.status = 'overdue';
        
        // ✅ Envoyer SMS de rappel si pas encore envoyé
        if (!loan.reminderSent) {
          sendReminderSMS(loan);
          loan.reminderSent = true;
        }
      }
    }
  });
}

/**
 * ✅ Simulation d'envoi de SMS de rappel
 */
function sendReminderSMS(loan) {
  console.log(`📱 SMS envoyé à ${loan.userName} pour le livre "${loan.bookTitle}"`);
  // TODO: Intégration avec API SMS (Twilio, etc.)
}

/**
 * ✅ Calcul des statistiques générales
 */
export function getStatistics() {
  const today = new Date().toISOString().split('T')[0];
  
  return {
    // Livres
    totalBooks: state.books.length,
    availableBooks: state.books.filter(b => b.availableCopies > 0).length,
    booksByMainCategory: {
      Jeune: state.books.filter(b => b.mainCategory === 'Jeune').length,
      Adulte: state.books.filter(b => b.mainCategory === 'Adulte').length,
    },
    
    // Emprunts
    activeLoans: state.loans.filter(l => l.status === 'active').length,
    overdueLoans: state.loans.filter(l => l.status === 'overdue').length,
    totalLoans: state.loans.length,
    
    // Utilisateurs
    totalUsers: state.users.length,
    subscribedUsers: state.users.filter(u => u.isSubscribed).length,
    activeUsers: state.users.filter(u => u.status === 'active').length,
    
    // Fréquentation
    visitsToday: state.visits.filter(v => v.date === today).length,
    totalVisits: state.visits.length,
  };
}

/**
 * ✅ Statistiques de fréquentation détaillées
 */
export function getVisitStatistics(period = 'today') {
  const today = new Date();
  let filtered = [];
  
  switch(period) {
    case 'today':
      const todayStr = today.toISOString().split('T')[0];
      filtered = state.visits.filter(v => v.date === todayStr);
      break;
      
    case 'month':
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();
      filtered = state.visits.filter(v => {
        const visitDate = new Date(v.date);
        return visitDate.getMonth() === currentMonth && 
               visitDate.getFullYear() === currentYear;
      });
      break;
      
    case 'year':
      const year = today.getFullYear();
      filtered = state.visits.filter(v => {
        const visitDate = new Date(v.date);
        return visitDate.getFullYear() === year;
      });
      break;
      
    case 'all':
      filtered = state.visits;
      break;
  }
  
  return {
    total: filtered.length,
    byReason: groupBy(filtered, 'reason'),
    subscribers: filtered.filter(v => {
      const user = state.users.find(u => u.id === v.userId);
      return user && user.isSubscribed;
    }).length,
    nonSubscribers: filtered.filter(v => {
      const user = state.users.find(u => u.id === v.userId);
      return user && !user.isSubscribed;
    }).length,
  };
}

/**
 * ✅ Top 5 des lecteurs les plus assidus
 */
export function getTopReaders() {
  const visitorCount = {};
  
  state.visits.forEach(visit => {
    if (!visitorCount[visit.userId]) {
      visitorCount[visit.userId] = {
        userId: visit.userId,
        userName: visit.userName,
        count: 0
      };
    }
    visitorCount[visit.userId].count++;
  });
  
  return Object.values(visitorCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

/**
 * ✅ Fonction utilitaire pour grouper par propriété
 */
function groupBy(array, key) {
  return array.reduce((result, item) => {
    const value = item[key];
    if (!result[value]) {
      result[value] = 0;
    }
    result[value]++;
    return result;
  }, {});
}

/**
 * ✅ Génération d'ID unique
 */
export function generateId(prefix = 'ID') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * ✅ Validation des données utilisateur
 */
export function validateUser(userData) {
  const errors = [];
  
  if (!userData.lastName || !userData.lastName.trim()) {
    errors.push('Le nom est obligatoire');
  }
  
  if (!userData.firstName || !userData.firstName.trim()) {
    errors.push('Le prénom est obligatoire');
  }
  
  if (!userData.profession) {
    errors.push('La profession est obligatoire');
  }
  
  if (!userData.gender) {
    errors.push('Le sexe est obligatoire');
  }
  
  if (!userData.phone || !userData.phone.trim()) {
    errors.push('Le numéro de téléphone est obligatoire');
  }
  
  // Photo obligatoire si abonné
  if (userData.isSubscribed && !userData.photo) {
    errors.push('La photo est obligatoire pour les abonnés');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * ✅ Validation des données de livre
 */
export function validateBook(bookData) {
  const errors = [];
  
  if (!bookData.mainCategory) {
    errors.push('La catégorie principale est obligatoire');
  }
  
  if (!bookData.detailedCategory) {
    errors.push('La catégorie détaillée est obligatoire');
  }
  
  if (!bookData.inventoryNumber || !bookData.inventoryNumber.trim()) {
    errors.push("Le numéro d'inventaire est obligatoire");
  }
  
  if (!bookData.authorLastName || !bookData.authorLastName.trim()) {
    errors.push("Le nom de l'auteur est obligatoire");
  }
  
  if (!bookData.title || !bookData.title.trim()) {
    errors.push('Le titre est obligatoire');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}