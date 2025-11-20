// api.js
// Authentification et futures appels API

import { state } from './state.js';

export const auth = {
  /**
   * Connexion utilisateur
   * @param {string} email 
   * @param {string} password 
   * @returns {boolean} Succès de la connexion
   */
  login(email, password) {
    // ✅ Validation basique
    if (!email || !password) {
      return false;
    }

    // Simulation d'authentification
    // TODO: Remplacer par un vrai appel API
    state.user = {
      id: '1',
      name: 'Admin User',
      email,
      role: 'admin',
    };
    state.isAuthenticated = true;

    // ✅ Utilise le router au lieu de manipuler directement le hash
    // Le router sera importé dans main.js
    return true;
  },

  /**
   * Déconnexion utilisateur
   */
  logout() {
    state.user = null;
    state.isAuthenticated = false;
    // ✅ Reset aussi les recherches
    state.search = {
      books: '',
      loans: '',
      users: '',
      returns: '',
      archives: '',
    };
  },

  /**
   * Récupère l'utilisateur connecté
   * @returns {Object|null}
   */
  getCurrentUser() {
    return state.user;
  },

  /**
   * Vérifie si l'utilisateur est authentifié
   * @returns {boolean}
   */
  isAuthenticated() {
    return state.isAuthenticated;
  },

  /**
   * ✅ Nouveau : Vérifie si l'utilisateur a un rôle spécifique
   * @param {string} role 
   * @returns {boolean}
   */
  hasRole(role) {
    return state.user && state.user.role === role;
  },
};