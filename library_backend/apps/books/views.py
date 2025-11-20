from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Book, BookCategory
from .serializers import BookSerializer, BookCategorySerializer

class BookCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BookCategory.objects.all()
    serializer_class = BookCategorySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name', 'main_category']


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.select_related('detailed_category')
    serializer_class = BookSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['main_category', 'detailed_category', 'is_archived']
    search_fields = ['title', 'author_last_name', 'author_first_name', 'inventory_number']
    ordering_fields = ['title', 'author_last_name', 'entry_date', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Statistiques sur les livres"""
        total = self.get_queryset().count()
        available = self.get_queryset().filter(available_copies__gt=0).count()
        by_category = {}
        
        for category in BookCategory.MAIN_CATEGORIES:
            by_category[category[0]] = self.get_queryset().filter(main_category=category[0]).count()
        
        return Response({
            'total': total,
            'available': available,
            'unavailable': total - available,
            'by_category': by_category
        })
    
    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        """Archiver un livre"""
        book = self.get_object()
        book.is_archived = True
        book.save()
        return Response({'status': 'livre archivé'})
    
    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        """Restaurer un livre archivé"""
        book = self.get_object()
        book.is_archived = False
        book.save()
        return Response({'status': 'livre restauré'})
