from django.db import models
from django.utils import timezone
from datetime import timedelta
from apps.books.models import Book
from apps.members.models import Member

class Loan(models.Model):
    """Modèle pour les emprunts"""
    STATUS_CHOICES = [
        ('ACTIVE', 'En cours'),
        ('OVERDUE', 'En retard'),
        ('RETURNED', 'Retourné'),
    ]
    
    book = models.ForeignKey(Book, on_delete=models.PROTECT, related_name='loans', verbose_name="Livre")
    member = models.ForeignKey(Member, on_delete=models.PROTECT, related_name='loans', verbose_name="Membre")
    
    borrow_date = models.DateField(default=timezone.now, verbose_name="Date d'emprunt")
    due_date = models.DateField(verbose_name="Date de retour prévue")
    return_date = models.DateField(null=True, blank=True, verbose_name="Date de retour effectif")
    
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE', verbose_name="Statut")
    reminder_sent = models.BooleanField(default=False, verbose_name="Rappel envoyé")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Emprunt'
        verbose_name_plural = 'Emprunts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'due_date']),
            models.Index(fields=['member', 'status']),
        ]
    
    def __str__(self):
        return f"{self.book.title} - {self.member.full_name}"
    
    def save(self, *args, **kwargs):
        # Définir la date de retour si non spécifiée
        if not self.due_date:
            from django.conf import settings
            duration = settings.LIBRARY_CONFIG['LOAN_DURATION_DAYS']
            self.due_date = self.borrow_date + timedelta(days=duration)
        
        # Mettre à jour le statut
        if not self.return_date:
            if timezone.now().date() > self.due_date:
                self.status = 'OVERDUE'
            else:
                self.status = 'ACTIVE'
        else:
            self.status = 'RETURNED'
        
        super().save(*args, **kwargs)
    
    @property
    def is_overdue(self):
        return self.status == 'OVERDUE'
    
    @property
    def days_overdue(self):
        if self.is_overdue:
            return (timezone.now().date() - self.due_date).days
        return 0


# ============================================
# apps/books/serializers.py
# ============================================

from rest_framework import serializers
from .models import Book, BookCategory

class BookCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BookCategory
        fields = ['id', 'name', 'main_category', 'created_at']
        read_only_fields = ['created_at']


class BookSerializer(serializers.ModelSerializer):
    detailed_category_name = serializers.CharField(source='detailed_category.name', read_only=True)
    is_available = serializers.BooleanField(read_only=True)
    borrowed_copies = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Book
        fields = [
            'id', 'inventory_number', 'entry_date',
            'author_first_name', 'author_last_name',
            'title', 'main_category', 'detailed_category', 'detailed_category_name',
            'place_of_publication', 'publisher', 'publication_date',
            'number_of_volumes', 'rating', 'observation',
            'total_copies', 'available_copies', 'borrowed_copies',
            'is_available', 'is_archived',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def validate(self, data):
        # Vérifier que available_copies <= total_copies
        total = data.get('total_copies', self.instance.total_copies if self.instance else 1)
        available = data.get('available_copies', self.instance.available_copies if self.instance else 1)
        
        if available > total:
            raise serializers.ValidationError(
                "Le nombre de copies disponibles ne peut pas dépasser le nombre total"
            )
        
        return data

