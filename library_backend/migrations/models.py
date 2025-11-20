"""
models.py
Modèles Django pour la Bibliothèque de Grand-Bassam
"""

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
import uuid


# ============================================
# USER MODEL (Extension du User Django)
# ============================================

class User(AbstractUser):
    """Modèle utilisateur étendu pour la bibliothèque"""
    
    PROFESSION_CHOICES = [
        ('ELEVE', 'Élève'),
        ('ETUDIANT', 'Étudiant'),
        ('AUTRE', 'Autre'),
    ]
    
    GENDER_CHOICES = [
        ('M', 'Masculin'),
        ('F', 'Féminin'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Actif'),
        ('blocked', 'Bloqué'),
    ]
    
    # Champs obligatoires
    user_id = models.CharField(max_length=50, unique=True, editable=False)
    first_name = models.CharField(max_length=100, verbose_name="Prénom")
    last_name = models.CharField(max_length=100, verbose_name="Nom")
    profession = models.CharField(max_length=20, choices=PROFESSION_CHOICES)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    phone = models.CharField(max_length=20, unique=True, verbose_name="Téléphone")
    
    # Abonnement
    is_subscribed = models.BooleanField(default=False, verbose_name="Abonné")
    subscription_fee = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        null=True, 
        blank=True,
        verbose_name="Frais d'abonnement"
    )
    subscription_date = models.DateField(null=True, blank=True, verbose_name="Date d'abonnement")
    subscription_expiry = models.DateField(null=True, blank=True, verbose_name="Expiration abonnement")
    
    # Photo (obligatoire si abonné)
    photo = models.ImageField(upload_to='users/photos/', null=True, blank=True)
    
    # Dates
    visit_date = models.DateField(null=True, blank=True, verbose_name="Date de venue")
    join_date = models.DateField(auto_now_add=True, verbose_name="Date d'inscription")
    
    # Statut
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"
        ordering = ['-created_at']
    
    def save(self, *args, **kwargs):
        # Générer l'ID utilisateur si nouveau
        if not self.user_id:
            self.user_id = f"USR-{uuid.uuid4().hex[:8].upper()}"
        
        # Calculer les frais d'abonnement automatiquement
        if self.is_subscribed and not self.subscription_fee:
            fees = {
                'ELEVE': 500,
                'ETUDIANT': 2000,
                'AUTRE': 3000,
            }
            self.subscription_fee = fees.get(self.profession, 0)
        
        # Calculer la date d'expiration (1 an)
        if self.is_subscribed and self.subscription_date and not self.subscription_expiry:
            from datetime import timedelta
            self.subscription_expiry = self.subscription_date + timedelta(days=365)
        
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.user_id})"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def can_borrow(self):
        """Vérifie si l'utilisateur peut emprunter"""
        return self.is_subscribed and self.status == 'active'


# ============================================
# BOOK CATEGORIES
# ============================================

class BookMainCategory(models.Model):
    """Catégories principales : Jeune / Adulte"""
    name = models.CharField(max_length=50, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Catégorie principale"
        verbose_name_plural = "Catégories principales"
        ordering = ['name']
    
    def __str__(self):
        return self.name


class BookDetailedCategory(models.Model):
    """27 catégories détaillées"""
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Catégorie détaillée"
        verbose_name_plural = "Catégories détaillées"
        ordering = ['name']
    
    def __str__(self):
        return self.name


# ============================================
# BOOK MODEL
# ============================================

class Book(models.Model):
    """Modèle pour les livres"""
    
    STATUS_CHOICES = [
        ('active', 'Actif'),
        ('archived', 'Archivé'),
    ]
    
    # Identifiants
    book_id = models.CharField(max_length=50, unique=True, editable=False)
    inventory_number = models.CharField(max_length=50, unique=True, verbose_name="N° d'inventaire")
    
    # Catégories
    main_category = models.ForeignKey(
        BookMainCategory,
        on_delete=models.PROTECT,
        related_name='books',
        verbose_name="Catégorie principale"
    )
    detailed_category = models.ForeignKey(
        BookDetailedCategory,
        on_delete=models.PROTECT,
        related_name='books',
        verbose_name="Catégorie détaillée"
    )
    
    # Informations du livre
    title = models.CharField(max_length=500, verbose_name="Titre")
    author_first_name = models.CharField(max_length=100, blank=True, verbose_name="Prénom auteur")
    author_last_name = models.CharField(max_length=100, verbose_name="Nom auteur")
    
    # Édition
    place_of_publication = models.CharField(max_length=100, blank=True, verbose_name="Lieu d'édition")
    publisher = models.CharField(max_length=200, blank=True, verbose_name="Éditeur")
    publication_date = models.CharField(max_length=20, blank=True, verbose_name="Date d'édition")
    
    # Détails
    number_of_volumes = models.IntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        verbose_name="Nombre de volumes"
    )
    rating = models.CharField(max_length=50, blank=True, verbose_name="Cote")
    observation = models.TextField(blank=True, verbose_name="Observation")
    
    # Copies
    total_copies = models.IntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        verbose_name="Copies totales"
    )
    available_copies = models.IntegerField(
        default=1,
        validators=[MinValueValidator(0)],
        verbose_name="Copies disponibles"
    )
    
    # Dates
    entry_date = models.DateField(verbose_name="Date d'entrée")
    
    # Statut
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Livre"
        verbose_name_plural = "Livres"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['inventory_number']),
            models.Index(fields=['title']),
            models.Index(fields=['main_category', 'detailed_category']),
            models.Index(fields=['status']),
        ]
    
    def save(self, *args, **kwargs):
        # Générer l'ID du livre si nouveau
        if not self.book_id:
            self.book_id = f"BOOK-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)
    
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.available_copies > self.total_copies:
            raise ValidationError("Les copies disponibles ne peuvent pas dépasser les copies totales")
        if self.available_copies < 0:
            raise ValidationError("Les copies disponibles ne peuvent pas être négatives")
    
    def __str__(self):
        return f"{self.title} - {self.author_last_name}"
    
    @property
    def author_full_name(self):
        if self.author_first_name:
            return f"{self.author_first_name} {self.author_last_name}"
        return self.author_last_name
    
    @property
    def is_available(self):
        return self.available_copies > 0


# ============================================
# LOAN MODEL
# ============================================

class Loan(models.Model):
    """Modèle pour les emprunts"""
    
    STATUS_CHOICES = [
        ('active', 'Actif'),
        ('returned', 'Retourné'),
        ('overdue', 'En retard'),
    ]
    
    # Identifiants
    loan_id = models.CharField(max_length=50, unique=True, editable=False)
    
    # Relations
    book = models.ForeignKey(
        Book,
        on_delete=models.PROTECT,
        related_name='loans'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='loans'
    )
    
    # Informations dénormalisées (pour performance)
    book_title = models.CharField(max_length=500)
    user_name = models.CharField(max_length=255)
    
    # Dates
    borrow_date = models.DateField(verbose_name="Date d'emprunt")
    due_date = models.DateField(verbose_name="Date de retour prévue")
    return_date = models.DateField(null=True, blank=True, verbose_name="Date de retour réelle")
    
    # Statut
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    # Rappel SMS
    reminder_sent = models.BooleanField(default=False, verbose_name="Rappel envoyé")
    reminder_sent_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Emprunt"
        verbose_name_plural = "Emprunts"
        ordering = ['-borrow_date']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['book', 'status']),
            models.Index(fields=['due_date']),
            models.Index(fields=['status']),
        ]
    
    def save(self, *args, **kwargs):
        # Générer l'ID de l'emprunt si nouveau
        if not self.loan_id:
            self.loan_id = f"LOAN-{uuid.uuid4().hex[:10].upper()}"
        
        # Dénormaliser les infos pour performance
        if not self.book_title:
            self.book_title = self.book.title
        if not self.user_name:
            self.user_name = self.user.full_name
        
        super().save(*args, **kwargs)
    
    def clean(self):
        from django.core.exceptions import ValidationError
        
        # Vérifier que l'utilisateur peut emprunter
        if not self.user.can_borrow:
            raise ValidationError("L'utilisateur doit être abonné et actif pour emprunter")
        
        # Vérifier la limite de 2 livres
        active_loans = Loan.objects.filter(
            user=self.user,
            status__in=['active', 'overdue']
        ).exclude(pk=self.pk)
        
        if active_loans.count() >= 2:
            raise ValidationError("L'utilisateur a déjà atteint la limite de 2 emprunts")
        
        # Vérifier la disponibilité
        if self.book.available_copies <= 0:
            raise ValidationError("Ce livre n'est pas disponible")
    
    def __str__(self):
        return f"{self.user_name} - {self.book_title}"
    
    @property
    def is_overdue(self):
        """Vérifie si l'emprunt est en retard"""
        if self.status == 'returned':
            return False
        return timezone.now().date() > self.due_date
    
    @property
    def days_overdue(self):
        """Nombre de jours de retard"""
        if not self.is_overdue:
            return 0
        return (timezone.now().date() - self.due_date).days


# ============================================
# VISIT MODEL (Fréquentation)
# ============================================

class Visit(models.Model):
    """Modèle pour le suivi de la fréquentation"""
    
    REASON_CHOICES = [
        ('LECTURE', 'Lecture sur place'),
        ('EMPRUNT', 'Emprunt'),
        ('RETOUR', 'Retour'),
        ('RECHERCHE', 'Recherche documentaire'),
        ('CONSULTATION', 'Consultation'),
        ('AUTRE', 'Autre'),
    ]
    
    # Identifiants
    visit_id = models.CharField(max_length=50, unique=True, editable=False)
    
    # Relation
    user = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='visits'
    )
    
    # Informations dénormalisées
    user_name = models.CharField(max_length=255)
    is_subscribed = models.BooleanField(default=False)
    profession = models.CharField(max_length=20)
    
    # Détails de la visite
    visit_date = models.DateField(verbose_name="Date de visite")
    visit_time = models.TimeField(verbose_name="Heure de visite")
    reason = models.CharField(max_length=20, choices=REASON_CHOICES)
    
    # Timestamp
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Visite"
        verbose_name_plural = "Visites"
        ordering = ['-visit_date', '-visit_time']
        indexes = [
            models.Index(fields=['user', 'visit_date']),
            models.Index(fields=['visit_date']),
            models.Index(fields=['reason']),
            models.Index(fields=['is_subscribed']),
        ]
    
    def save(self, *args, **kwargs):
        # Générer l'ID de visite si nouveau
        if not self.visit_id:
            self.visit_id = f"VISIT-{uuid.uuid4().hex[:10].upper()}"
        
        # Dénormaliser les infos
        if not self.user_name:
            self.user_name = self.user.full_name
        self.is_subscribed = self.user.is_subscribed
        self.profession = self.user.profession
        
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.user_name} - {self.visit_date} {self.visit_time}"


# ============================================
# ARCHIVED BOOK MODEL
# ============================================

class ArchivedBook(models.Model):
    """Modèle pour les livres archivés"""
    
    # Copie de tous les champs du livre
    original_book_id = models.CharField(max_length=50)
    inventory_number = models.CharField(max_length=50)
    
    main_category_name = models.CharField(max_length=50)
    detailed_category_name = models.CharField(max_length=100)
    
    title = models.CharField(max_length=500)
    author_first_name = models.CharField(max_length=100, blank=True)
    author_last_name = models.CharField(max_length=100)
    
    place_of_publication = models.CharField(max_length=100, blank=True)
    publisher = models.CharField(max_length=200, blank=True)
    publication_date = models.CharField(max_length=20, blank=True)
    
    number_of_volumes = models.IntegerField(default=1)
    rating = models.CharField(max_length=50, blank=True)
    observation = models.TextField(blank=True)
    
    total_copies = models.IntegerField(default=1)
    available_copies = models.IntegerField(default=1)
    
    entry_date = models.DateField()
    
    # Infos d'archivage
    archived_at = models.DateTimeField(auto_now_add=True)
    archived_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='archived_books'
    )
    archive_reason = models.TextField(blank=True)
    
    class Meta:
        verbose_name = "Livre archivé"
        verbose_name_plural = "Livres archivés"
        ordering = ['-archived_at']
    
    def __str__(self):
        return f"{self.title} - {self.author_last_name} (Archivé)"


# ============================================
# ACTIVITY LOG MODEL
# ============================================

class ActivityLog(models.Model):
    """Logs d'audit pour traçabilité"""
    
    ACTION_CHOICES = [
        ('CREATE', 'Création'),
        ('UPDATE', 'Modification'),
        ('DELETE', 'Suppression'),
        ('LOGIN', 'Connexion'),
        ('LOGOUT', 'Déconnexion'),
    ]
    
    ENTITY_CHOICES = [
        ('USER', 'Utilisateur'),
        ('BOOK', 'Livre'),
        ('LOAN', 'Emprunt'),
        ('VISIT', 'Visite'),
    ]
    
    # Qui a fait l'action
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='activity_logs'
    )
    
    # Détails de l'action
    action_type = models.CharField(max_length=20, choices=ACTION_CHOICES)
    entity_type = models.CharField(max_length=20, choices=ENTITY_CHOICES)
    entity_id = models.CharField(max_length=50, blank=True)
    
    # Détails JSON
    details = models.JSONField(blank=True, null=True)
    
    # Métadonnées
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    # Timestamp
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Log d'activité"
        verbose_name_plural = "Logs d'activité"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['action_type']),
            models.Index(fields=['entity_type', 'entity_id']),
        ]
    
    def __str__(self):
        return f"{self.action_type} - {self.entity_type} - {self.created_at}"


# ============================================
# SETTINGS MODEL
# ============================================

class Setting(models.Model):
    """Configuration du système"""
    
    key = models.CharField(max_length=100, unique=True, primary_key=True)
    value = models.TextField()
    description = models.TextField(blank=True)
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Paramètre"
        verbose_name_plural = "Paramètres"
        ordering = ['key']
    
    def __str__(self):
        return f"{self.key}: {self.value}"
    
    @classmethod
    def get_value(cls, key, default=None):
        """Récupérer une valeur de configuration"""
        try:
            return cls.objects.get(key=key).value
        except cls.DoesNotExist:
            return default
    
    @classmethod
    def set_value(cls, key, value, description=''):
        """Définir une valeur de configuration"""
        obj, created = cls.objects.update_or_create(
            key=key,
            defaults={'value': value, 'description': description}
        )
        return obj