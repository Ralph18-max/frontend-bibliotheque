// ui/toast.js
// Système de notifications toast

export const toast = {
  /**
   * Affiche une notification toast
   * @param {string} title - Titre du toast
   * @param {string} description - Description (optionnel)
   * @param {string} type - Type: 'success', 'error', 'warning', 'info'
   */
  show(title, description = '', type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) {
      console.warn('Toast container not found');
      return;
    }

    // ✅ Créer le toast avec le type approprié
    const toastDiv = document.createElement('div');
    toastDiv.className = `toast toast-${type}`;
    
    // ✅ Icônes selon le type
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    
    const icon = icons[type] || icons.info;
    
    toastDiv.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${description ? `<div class="toast-description">${description}</div>` : ''}
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    container.appendChild(toastDiv);

    // ✅ Animation d'entrée
    setTimeout(() => {
      toastDiv.classList.add('toast-show');
    }, 10);

    // ✅ Auto-suppression après 3 secondes
    setTimeout(() => {
      toastDiv.classList.remove('toast-show');
      toastDiv.classList.add('toast-hide');
      setTimeout(() => {
        if (toastDiv.parentElement) {
          toastDiv.remove();
        }
      }, 300);
    }, 3000);
  },

  /**
   * ✅ Raccourcis pour les types courants
   */
  success(title, description = '') {
    this.show(title, description, 'success');
  },

  error(title, description = '') {
    this.show(title, description, 'error');
  },

  warning(title, description = '') {
    this.show(title, description, 'warning');
  },

  info(title, description = '') {
    this.show(title, description, 'info');
  },
};