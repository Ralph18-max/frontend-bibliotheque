from django.db import models
from django.core.validators import RegexValidator

class Member(models.Model):
    """Modèle pour les membres de la bibliothèque"""
    GENDER_CHOICES = [
        ('M', 'Masculin'),
        ('F', 'Féminin'),
    ]
    
    PROFESSION_CHOICES = [
        ('ELEVE', 'Élève'),
        ('ETUDIANT', 'Étudiant'),
        ('AUTRE', 'Autre'),
    ]
    
    STATUS_CHOICES = [
        ('ACTIVE', 'Actif'),
        ('BLOCKED', 'Bloqué'),
    ]
    
    # Informations personnelles
    last_name = models.CharField(max_length=100, verbose_name="Nom")
    first_name = models.CharField(max_length=100, verbose_name="Prénom")
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, verbose_name="Sexe")
    
    phone_regex = RegexValidator(
        regex=r'^\+225\d{10}$',
        message="Le format doit être: '+225XXXXXXXXXX'"
    )
    phone = models.CharField(validators=[phone_regex], max_length=15, unique=True, verbose_name="Téléphone")
    
    profession = models.CharField(max_length=10, choices=PROFESSION_CHOICES, verbose_name="Profession")
    
    # Abonnement
    is_subscribed = models.BooleanField(default=False, verbose_name="Abonné")
    subscription_fee = models.PositiveIntegerField(default=0, verbose_name="Frais d'abonnement")
    subscription_date = models.DateField(null=True, blank=True, verbose_name="Date d'abonnement")
    subscription_expiry = models.DateField(null=True, blank=True, verbose_name="Expiration abonnement")
    
    # Photo (obligatoire si abonné)
    photo = models.ImageField(upload_to='members/photos/', null=True, blank=True, verbose_name="Photo")
    
    # Statut
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE', verbose_name="Statut")
    visit_date = models.DateField(verbose_name="Date de première venue")
    
    # Métadonnées
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Membre'
        verbose_name_plural = 'Membres'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['phone']),
            models.Index(fields=['last_name', 'first_name']),
            models.Index(fields=['is_subscribed', 'status']),
        ]
    
    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def can_borrow(self):
        """Vérifie si le membre peut emprunter"""
        from apps.loans.models import Loan
        active_loans = Loan.objects.filter(
            member=self,
            status__in=['ACTIVE', 'OVERDUE']
        ).count()
        
        from django.conf import settings
        max_loans = settings.LIBRARY_CONFIG['MAX_LOANS_PER_USER']
        
        return self.is_subscribed and self.status == 'ACTIVE' and active_loans < max_loans
