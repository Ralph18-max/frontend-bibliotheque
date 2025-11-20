from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    """Modèle utilisateur personnalisé"""
    ROLE_CHOICES = [
        ('ADMIN', 'Administrateur'),
        ('LIBRARIAN', 'Bibliothécaire'),
    ]
    
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='LIBRARIAN')
    phone = models.CharField(max_length=15, blank=True)
    
    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'
    
    def __str__(self):
        return self.username

