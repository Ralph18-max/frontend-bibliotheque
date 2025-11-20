// users.js
// Gestion des utilisateurs (CRUD) - VERSION COMPLÈTE

import { state, validateUser, generateId } from './state.js';
import { modal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';

/**
 * ✅ Ouvre la modale pour ajouter un utilisateur
 */
export function openAddUserModal() {
  const content = `
    <form id="add-user-form" class="space-y-4 p-6">
      <h2 class="text-xl font-semibold mb-4">Ajouter un utilisateur</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Nom *</label>
          <input id="user-lastname" type="text" placeholder="Nom de famille" required class="input w-full">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Prénom *</label>
          <input id="user-firstname" type="text" placeholder="Prénom" required class="input w-full">
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Profession *</label>
          <select id="user-profession" class="input w-full" required>
            <option value="">-- Sélectionnez --</option>
            <option value="Élève">Élève (500 F)</option>
            <option value="Étudiant">Étudiant (2000 F)</option>
            <option value="Autre">Autre (3000 F)</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Sexe *</label>
          <select id="user-gender" class="input w-full" required>
            <option value="">-- Sélectionnez --</option>
            <option value="M">Masculin</option>
            <option value="F">Féminin</option>
          </select>
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Téléphone *</label>
        <input id="user-phone" type="tel" placeholder="+225 07 XX XX XX XX" required class="input w-full">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Date de venue</label>
        <input id="user-visit-date" type="date" class="input w-full" value="${new Date().toISOString().split('T')[0]}">
      </div>
      
      <div class="border-t border-border pt-4">
        <label class="flex items-center gap-2 cursor-pointer">
          <input id="user-subscribed" type="checkbox" class="w-5 h-5">
          <span class="font-medium">Abonné ?</span>
        </label>
        <div id="subscription-info" class="hidden mt-2 p-3 bg-blue-50 rounded-lg text-sm">
          <p class="font-medium">Tarif : <span id="subscription-fee">0</span> F</p>
          <p class="text-xs text-muted-foreground mt-1">⚠️ Photo obligatoire pour les abonnés</p>
        </div>
      </div>
      
      <div id="photo-section" class="hidden">
        <label class="block text-sm font-medium mb-1">Photo *</label>
        <input id="user-photo" type="file" accept="image/*" class="input w-full">
        <div id="photo-preview" class="mt-2"></div>
      </div>
      
      <div class="flex justify-end gap-2 pt-4">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" class="btn btn-primary">Ajouter</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('add-user-form');
    const cancelBtn = document.getElementById('cancel-btn');
    const subscribedCheckbox = document.getElementById('user-subscribed');
    const professionSelect = document.getElementById('user-profession');
    const subscriptionInfo = document.getElementById('subscription-info');
    const photoSection = document.getElementById('photo-section');
    const photoInput = document.getElementById('user-photo');
    
    // Gestion de l'abonnement
    subscribedCheckbox?.addEventListener('change', (e) => {
      if (e.target.checked) {
        subscriptionInfo?.classList.remove('hidden');
        photoSection?.classList.remove('hidden');
        updateSubscriptionFee();
      } else {
        subscriptionInfo?.classList.add('hidden');
        photoSection?.classList.add('hidden');
      }
    });
    
    // Mise à jour du tarif selon la profession
    professionSelect?.addEventListener('change', updateSubscriptionFee);
    
    function updateSubscriptionFee() {
      const profession = professionSelect?.value;
      const feeSpan = document.getElementById('subscription-fee');
      if (profession && feeSpan) {
        feeSpan.textContent = state.config.subscriptionFees[profession] || 0;
      }
    }
    
    // Aperçu de la photo
    photoInput?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const preview = document.getElementById('photo-preview');
          if (preview) {
            preview.innerHTML = `<img src="${event.target.result}" class="w-32 h-32 object-cover rounded-lg border">`;
          }
        };
        reader.readAsDataURL(file);
      }
    });

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    if (form) {
      form.addEventListener('submit', handleAddUser);
    }
  }, 0);
}

/**
 * ✅ Gère la soumission du formulaire d'ajout
 */
async function handleAddUser(e) {
  e.preventDefault();

  const lastName = document.getElementById('user-lastname')?.value.trim();
  const firstName = document.getElementById('user-firstname')?.value.trim();
  const profession = document.getElementById('user-profession')?.value;
  const gender = document.getElementById('user-gender')?.value;
  const phone = document.getElementById('user-phone')?.value.trim();
  const visitDate = document.getElementById('user-visit-date')?.value;
  const isSubscribed = document.getElementById('user-subscribed')?.checked;
  const photoInput = document.getElementById('user-photo');
  
  // Photo en base64
  let photoBase64 = null;
  if (photoInput?.files[0]) {
    photoBase64 = await fileToBase64(photoInput.files[0]);
  }

  // Préparer les données
  const userData = {
    lastName,
    firstName,
    profession,
    gender,
    phone,
    visitDate: visitDate || new Date().toISOString().split('T')[0],
    isSubscribed,
    photo: photoBase64,
  };

  // Validation
  const validation = validateUser(userData);
  if (!validation.isValid) {
    toast.error('Erreur de validation', validation.errors.join('<br>'));
    return;
  }

  // Vérifier téléphone unique
  if (state.users.some(u => u.phone === phone)) {
    toast.error('Téléphone existant', 'Un utilisateur avec ce numéro existe déjà.');
    return;
  }

  // Créer l'utilisateur
  const today = new Date().toISOString().split('T')[0];
  const user = {
    id: generateId('USR'),
    lastName,
    firstName,
    profession,
    visitDate: userData.visitDate,
    gender,
    phone,
    isSubscribed,
    subscriptionFee: isSubscribed ? state.config.subscriptionFees[profession] : 0,
    subscriptionDate: isSubscribed ? today : null,
    subscriptionExpiry: isSubscribed ? getSubscriptionExpiry(today) : null,
    photo: photoBase64,
    status: 'active',
    joinDate: today,
  };

  state.users.push(user);
  modal.close();
  
  toast.success('Utilisateur ajouté', `${firstName} ${lastName} a été ajouté avec succès.`);
  
  window.dispatchEvent(new CustomEvent('users-updated'));
}

/**
 * ✅ Ouvre la modale pour modifier un utilisateur
 */
export function editUser(id) {
  const user = state.users.find(u => u.id === id);
  if (!user) {
    toast.error('Erreur', 'Utilisateur introuvable.');
    return;
  }

  const content = `
    <form id="edit-user-form" class="space-y-4 p-6">
      <h2 class="text-xl font-semibold mb-4">Modifier l'utilisateur</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Nom *</label>
          <input id="user-lastname" type="text" required class="input w-full" value="${user.lastName}">
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Prénom *</label>
          <input id="user-firstname" type="text" required class="input w-full" value="${user.firstName}">
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Profession *</label>
          <select id="user-profession" class="input w-full" required>
            <option value="Élève" ${user.profession === 'Élève' ? 'selected' : ''}>Élève (500 F)</option>
            <option value="Étudiant" ${user.profession === 'Étudiant' ? 'selected' : ''}>Étudiant (2000 F)</option>
            <option value="Autre" ${user.profession === 'Autre' ? 'selected' : ''}>Autre (3000 F)</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-1">Sexe *</label>
          <select id="user-gender" class="input w-full" required>
            <option value="M" ${user.gender === 'M' ? 'selected' : ''}>Masculin</option>
            <option value="F" ${user.gender === 'F' ? 'selected' : ''}>Féminin</option>
          </select>
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Téléphone *</label>
        <input id="user-phone" type="tel" required class="input w-full" value="${user.phone}">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Statut</label>
        <select id="user-status" class="input w-full">
          <option value="active" ${user.status === 'active' ? 'selected' : ''}>Actif</option>
          <option value="blocked" ${user.status === 'blocked' ? 'selected' : ''}>Bloqué</option>
        </select>
      </div>
      
      <div class="border-t border-border pt-4">
        <label class="flex items-center gap-2 cursor-pointer">
          <input id="user-subscribed" type="checkbox" class="w-5 h-5" ${user.isSubscribed ? 'checked' : ''}>
          <span class="font-medium">Abonné ?</span>
        </label>
        ${user.isSubscribed ? `
          <div class="mt-2 p-3 bg-blue-50 rounded-lg text-sm">
            <p><strong>Tarif :</strong> ${user.subscriptionFee} F</p>
            <p><strong>Date d'abonnement :</strong> ${user.subscriptionDate}</p>
            <p><strong>Expiration :</strong> ${user.subscriptionExpiry}</p>
          </div>
        ` : ''}
      </div>
      
      ${user.photo ? `
        <div>
          <label class="block text-sm font-medium mb-1">Photo actuelle</label>
          <img src="${user.photo}" class="w-32 h-32 object-cover rounded-lg border">
        </div>
      ` : ''}
      
      <div class="flex justify-end gap-2 pt-4">
        <button type="button" id="cancel-btn" class="btn btn-secondary">Annuler</button>
        <button type="submit" class="btn btn-primary">Enregistrer</button>
      </div>
    </form>
  `;

  modal.open(content);

  setTimeout(() => {
    const form = document.getElementById('edit-user-form');
    const cancelBtn = document.getElementById('cancel-btn');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => modal.close());
    }

    if (form) {
      form.addEventListener('submit', (e) => handleEditUser(e, id));
    }
  }, 0);
}

/**
 * ✅ Gère la soumission du formulaire de modification - CORRIGÉ
 */
function handleEditUser(e, userId) {
  e.preventDefault();

  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  const lastName = document.getElementById('user-lastname')?.value.trim();
  const firstName = document.getElementById('user-firstname')?.value.trim();
  const profession = document.getElementById('user-profession')?.value;
  const gender = document.getElementById('user-gender')?.value;
  const phone = document.getElementById('user-phone')?.value.trim();
  const status = document.getElementById('user-status')?.value;
  const isSubscribed = document.getElementById('user-subscribed')?.checked;

  // Validation
  if (!lastName || !firstName || !profession || !gender || !phone) {
    toast.error('Erreur', 'Tous les champs obligatoires doivent être remplis.');
    return;
  }

  // Vérifier téléphone unique (sauf pour cet utilisateur)
  if (state.users.some(u => u.phone === phone && u.id !== userId)) {
    toast.error('Téléphone existant', 'Un autre utilisateur avec ce numéro existe déjà.');
    return;
  }

  // Mettre à jour
  user.lastName = lastName;
  user.firstName = firstName;
  user.profession = profession;
  user.gender = gender;
  user.phone = phone;
  user.status = status;
  user.isSubscribed = isSubscribed;
  
  // Mettre à jour les frais si changement de profession ou d'abonnement
  if (isSubscribed) {
    user.subscriptionFee = state.config.subscriptionFees[profession];
  }

  modal.close();
  toast.success('Utilisateur modifié', 'Les informations ont été mises à jour.');
  
  window.dispatchEvent(new CustomEvent('users-updated'));
}

/**
 * ✅ Autres fonctions (suite dans le prochain message)
 */

// Fonction utilitaire pour convertir fichier en base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Calculer la date d'expiration (1 an)
function getSubscriptionExpiry(startDate) {
  const date = new Date(startDate);
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().split('T')[0];
}

export function deleteUser(id) {
  const user = state.users.find(u => u.id === id);
  if (!user) return;

  const activeLoans = state.loans.filter(l => l.userId === id && l.status === 'active');
  if (activeLoans.length > 0) {
    toast.error('Impossible', `Cet utilisateur a ${activeLoans.length} emprunt(s) actif(s).`);
    return;
  }

  modal.confirm(
    'Supprimer cet utilisateur ?',
    `Êtes-vous sûr de vouloir supprimer "${user.firstName} ${user.lastName}" ?`,
    () => {
      const index = state.users.findIndex(u => u.id === id);
      if (index !== -1) {
        state.users.splice(index, 1);
        toast.success('Utilisateur supprimé', 'L\'utilisateur a été supprimé.');
        window.dispatchEvent(new CustomEvent('users-updated'));
      }
    }
  );
}

export function toggleUserStatus(id) {
  const user = state.users.find(u => u.id === id);
  if (!user) return;

  user.status = user.status === 'active' ? 'blocked' : 'active';
  toast.success('Statut modifié', `${user.firstName} ${user.lastName} a été ${user.status === 'blocked' ? 'bloqué' : 'débloqué'}.`);
  
  window.dispatchEvent(new CustomEvent('users-updated'));
}

export function getFilteredUsers() {
  const searchTerm = state.search.users.toLowerCase();
  
  if (!searchTerm) return state.users;
  
  return state.users.filter(u =>
    u.lastName.toLowerCase().includes(searchTerm) ||
    u.firstName.toLowerCase().includes(searchTerm) ||
    u.phone.toLowerCase().includes(searchTerm) ||
    u.id.toLowerCase().includes(searchTerm)
  );
}