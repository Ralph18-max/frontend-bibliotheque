// ui/modal.js
// Gestion des modales (popups)

export const modal = {
  /**
   * Ferme la modale
   */
  close() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.classList.add('hidden');
      // ✅ Nettoie le contenu pour éviter les fuites mémoire
      const content = document.getElementById('modal-content');
      if (content) {
        content.innerHTML = '';
      }
    }
  },

  /**
   * Ouvre une modale avec du contenu HTML
   * @param {string} content - Contenu HTML à afficher
   */
  open(content) {
    const overlay = document.getElementById('modal-overlay');
    const contentDiv = document.getElementById('modal-content');
    
    if (overlay && contentDiv) {
      contentDiv.innerHTML = content;
      overlay.classList.remove('hidden');
    }
  },

  /**
   * ✅ Nouveau : Ouvre une modale de confirmation
   * @param {string} title - Titre de la confirmation
   * @param {string} message - Message à afficher
   * @param {Function} onConfirm - Callback si confirmé
   */
  confirm(title, message, onConfirm) {
    const content = `
      <div class="p-6 space-y-4">
        <h2 class="text-xl font-semibold">${title}</h2>
        <p class="text-muted-foreground">${message}</p>
        <div class="flex justify-end gap-2">
          <button id="modal-cancel" class="btn btn-secondary">Annuler</button>
          <button id="modal-confirm" class="btn btn-primary">Confirmer</button>
        </div>
      </div>
    `;
    
    this.open(content);
    
    // ✅ Attacher les événements après l'ouverture
    setTimeout(() => {
      document.getElementById('modal-cancel')?.addEventListener('click', () => {
        this.close();
      });
      
      document.getElementById('modal-confirm')?.addEventListener('click', () => {
        onConfirm();
        this.close();
      });
    }, 0);
  }
};

// ✅ Fermer la modale en cliquant sur l'overlay
const overlay = document.getElementById('modal-overlay');
if (overlay) {
  overlay.addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') {
      modal.close();
    }
  });
}

// ✅ Fermer la modale avec la touche Échap
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    modal.close();
  }
});