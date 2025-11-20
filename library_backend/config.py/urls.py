from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    
    # API Endpoints
    path('api/auth/', include('apps.authentication.urls')),
    path('api/books/', include('apps.books.urls')),
    path('api/loans/', include('apps.loans.urls')),
    path('api/members/', include('apps.members.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# ============================================
# apps/books/models.py
# ============================================

from django.db import models
from django.core.validators import MinValueValidator

class BookCategory(models.Model):
    """Catégories de livres"""
    MAIN_CATEGORIES = [
        ('JEUNE', 'Jeune'),
        ('ADULTE', 'Adulte'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    main_category = models.CharField(max_length=10, choices=MAIN_CATEGORIES)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Catégorie'
        verbose_name_plural = 'Catégories'
        ordering = ['main_category', 'name']
    
    def __str__(self):
        return f"{self.get_main_category_display()} - {self.name}"


class Book(models.Model):
    """Modèle pour les livres"""
    inventory_number = models.CharField(max_length=50, unique=True, verbose_name="N° d'inventaire")
    entry_date = models.DateField(verbose_name="Date d'entrée")
    
    # Auteur
    author_first_name = models.CharField(max_length=100, blank=True, verbose_name="Prénom de l'auteur")
    author_last_name = models.CharField(max_length=100, verbose_name="Nom de l'auteur")
    
    # Détails du livre
    title = models.CharField(max_length=300, verbose_name="Titre")
    main_category = models.CharField(max_length=10, choices=BookCategory.MAIN_CATEGORIES)
    detailed_category = models.ForeignKey(BookCategory, on_delete=models.PROTECT, related_name='books')
    
    # Publication
    place_of_publication = models.CharField(max_length=100, blank=True, verbose_name="Lieu d'édition")
    publisher = models.CharField(max_length=200, blank=True, verbose_name="Éditeur")
    publication_date = models.CharField(max_length=20, blank=True, verbose_name="Date d'édition")
    
    # Caractéristiques
    number_of_volumes = models.PositiveIntegerField(default=1, verbose_name="Nombre de volumes")
    rating = models.CharField(max_length=50, blank=True, verbose_name="Cote")
    observation = models.TextField(blank=True, verbose_name="Observation")
    
    # Gestion des copies
    total_copies = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        verbose_name="Nombre total d'exemplaires"
    )
    available_copies = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(0)],
        verbose_name="Exemplaires disponibles"
    )
    
    # Métadonnées
    is_archived = models.BooleanField(default=False, verbose_name="Archivé")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Livre'
        verbose_name_plural = 'Livres'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['inventory_number']),
            models.Index(fields=['title']),
            models.Index(fields=['author_last_name']),
            models.Index(fields=['main_category', 'detailed_category']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.author_last_name}"
    
    @property
    def is_available(self):
        return self.available_copies > 0
    
    @property
    def borrowed_copies(self):
        return self.total_copies - self.available_copies
