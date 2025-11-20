"""
views.py
Views et ViewSets pour l'API REST - Bibliothèque de Grand-Bassam
"""

from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q, Count, F
from django.utils import timezone
from datetime import timedelta
from django_filters.rest_framework import DjangoFilterBackend

from .models import (
    User, Book, BookMainCategory, BookDetailedCategory,
    Loan, Visit, ArchivedBook, ActivityLog, Setting
)
from ..serializers import (
    UserSerializer, UserCreateSerializer, UserStatsSerializer,
    BookSerializer, BookListSerializer,
    BookMainCategorySerializer, BookDetailedCategorySerializer,
    LoanSerializer, LoanReturnSerializer, LoanExtendSerializer,
    VisitSerializer, VisitCreateSerializer, VisitStatsSerializer,
    ArchivedBookSerializer, ActivityLogSerializer,
    SettingSerializer, DashboardStatsSerializer
)
from .utils import log_activity, send_sms_reminder


# ============================================
# USER VIEWSET
# ============================================

class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les utilisateurs
    
    list: Liste tous les utilisateurs
    retrieve: Détails d'un utilisateur
    create: Créer un utilisateur
    update: Modifier un utilisateur
    destroy: Supprimer un utilisateur
    """
    
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'user_id', 'phone', 'email']
    filterset_fields = ['profession', 'gender', 'is_subscribed', 'status']
    ordering_fields = ['created_at', 'last_name', 'subscription_expiry']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer
    
    def perform_create(self, serializer):
        user = serializer.save()
        log_activity(self.request.user, 'CREATE', 'USER', user.user_id, serializer.data)
    
    def perform_update(self, serializer):
        user = serializer.save()
        log_activity(self.request.user, 'UPDATE', 'USER', user.user_id, serializer.data)
    
    def perform_destroy(self, instance):
        # Vérifier qu'il n'a pas d'emprunts actifs
        active_loans = Loan.objects.filter(
            user=instance,
            status__in=['active', 'overdue']
        ).count()
        
        if active_loans > 0:
            raise serializers.ValidationError(
                f"Impossible de supprimer : {active_loans} emprunt(s) actif(s)"
            )
        
        log_activity(self.request.user, 'DELETE', 'USER', instance.user_id, {})
        instance.delete()
    
    @action(detail=True, methods=['get'])
    def stats(self, request, pk=None):
        """Statistiques d'un utilisateur"""
        user = self.get_object()
        
        total_visits = Visit.objects.filter(user=user).count()
        
        loans = Loan.objects.filter(user=user)
        total_loans = loans.count()
        active_loans = loans.filter(status__in=['active', 'overdue']).count()
        completed_loans = loans.filter(status='returned').count()
        overdue_loans = loans.filter(status='overdue').count()
        
        stats = {
            'total_visits': total_visits,
            'total_loans': total_loans,
            'active_loans': active_loans,
            'completed_loans': completed_loans,
            'overdue_loans': overdue_loans,
            'can_borrow_more': active_loans < 2,
            'remaining_slots': max(0, 2 - active_loans)
        }
        
        serializer = UserStatsSerializer(stats)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def visit_history(self, request, pk=None):
        """Historique des visites d'un utilisateur"""
        user = self.get_object()
        visits = Visit.objects.filter(user=user).order_by('-visit_date', '-visit_time')
        
        # Pagination optionnelle
        page = self.paginate_queryset(visits)
        if page is not None:
            serializer = VisitSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = VisitSerializer(visits, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def toggle_status(self, request, pk=None):
        """Bloquer/Débloquer un utilisateur"""
        user = self.get_object()
        user.status = 'blocked' if user.status == 'active' else 'active'
        user.save()
        
        log_activity(request.user, 'UPDATE', 'USER', user.user_id, {
            'action': 'toggle_status',
            'new_status': user.status
        })
        
        serializer = self.get_serializer(user)
        return Response(serializer.data)


# ============================================
# BOOK CATEGORY VIEWSETS
# ============================================

class BookMainCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet pour les catégories principales (lecture seule)"""
    
    queryset = BookMainCategory.objects.all()
    serializer_class = BookMainCategorySerializer
    permission_classes = [IsAuthenticated]


class BookDetailedCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet pour les catégories détaillées (lecture seule)"""
    
    queryset = BookDetailedCategory.objects.all()
    serializer_class = BookDetailedCategorySerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


# ============================================
# BOOK VIEWSET
# ============================================

class BookViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les livres
    
    Filtrage par catégories, disponibilité, recherche
    """
    
    queryset = Book.objects.filter(status='active')
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'author_first_name', 'author_last_name', 'inventory_number', 'isbn']
    filterset_fields = ['main_category', 'detailed_category', 'status']
    ordering_fields = ['title', 'author_last_name', 'entry_date', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return BookListSerializer
        return BookSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filtrer par disponibilité
        available = self.request.query_params.get('available', None)
        if available is not None:
            if available.lower() == 'true':
                queryset = queryset.filter(available_copies__gt=0)
            elif available.lower() == 'false':
                queryset = queryset.filter(available_copies=0)
        
        return queryset
    
    def perform_create(self, serializer):
        book = serializer.save()
        log_activity(self.request.user, 'CREATE', 'BOOK', book.book_id, serializer.data)
    
    def perform_update(self, serializer):
        book = serializer.save()
        log_activity(self.request.user, 'UPDATE', 'BOOK', book.book_id, serializer.data)
    
    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        """Archiver un livre"""
        book = self.get_object()
        
        # Vérifier qu'il n'y a pas de copies empruntées
        if book.available_copies < book.total_copies:
            return Response({
                'detail': f'{book.total_copies - book.available_copies} copie(s) sont empruntée(s)'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Créer l'archive
        archived = ArchivedBook.objects.create(
            original_book_id=book.book_id,
            inventory_number=book.inventory_number,
            main_category_name=book.main_category.name,
            detailed_category_name=book.detailed_category.name,
            title=book.title,
            author_first_name=book.author_first_name,
            author_last_name=book.author_last_name,
            place_of_publication=book.place_of_publication,
            publisher=book.publisher,
            publication_date=book.publication_date,
            number_of_volumes=book.number_of_volumes,
            rating=book.rating,
            observation=book.observation,
            total_copies=book.total_copies,
            available_copies=book.available_copies,
            entry_date=book.entry_date,
            archived_by=request.user,
            archive_reason=request.data.get('reason', '')
        )
        
        # Marquer comme archivé
        book.status = 'archived'
        book.save()
        
        log_activity(request.user, 'UPDATE', 'BOOK', book.book_id, {
            'action': 'archive'
        })
        
        return Response({'detail': 'Livre archivé avec succès'})
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Livres groupés par catégorie"""
        main_category = request.query_params.get('main_category', None)
        detailed_category = request.query_params.get('detailed_category', None)
        
        queryset = self.get_queryset()
        
        if main_category:
            queryset = queryset.filter(main_category__name=main_category)
        
        if detailed_category:
            queryset = queryset.filter(detailed_category__name=detailed_category)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


# ============================================
# LOAN VIEWSET
# ============================================

class LoanViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les emprunts
    
    Gestion complète des emprunts, retours, prolongations
    """
    
    queryset = Loan.objects.all()
    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['book_title', 'user_name', 'loan_id']
    filterset_fields = ['status', 'user', 'book']
    ordering_fields = ['borrow_date', 'due_date', 'created_at']
    ordering = ['-created_at']
    
    def perform_create(self, serializer):
        loan = serializer.save()
        log_activity(self.request.user, 'CREATE', 'LOAN', loan.loan_id, serializer.data)
    
    @action(detail=False, methods=['post'])
    def return_book(self, request):
        """Retourner un livre"""
        serializer = LoanReturnSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        loan = serializer.save()
        
        log_activity(request.user, 'UPDATE', 'LOAN', loan.loan_id, {
            'action': 'return',
            'return_date': str(loan.return_date)
        })
        
        return Response(LoanSerializer(loan).data)
    
    @action(detail=False, methods=['post'])
    def extend(self, request):
        """Prolonger un emprunt"""
        serializer = LoanExtendSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        loan = serializer.save()
        
        log_activity(request.user, 'UPDATE', 'LOAN', loan.loan_id, {
            'action': 'extend',
            'new_due_date': str(loan.due_date)
        })
        
        return Response(LoanSerializer(loan).data)
    
    @action(detail=False, methods=['get'])
    def overdue(self, request):
        """Liste des emprunts en retard"""
        overdue_loans = self.get_queryset().filter(status='overdue')
        serializer = self.get_serializer(overdue_loans, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def update_overdue(self, request):
        """Mettre à jour les emprunts en retard"""
        today = timezone.now().date()
        updated = Loan.objects.filter(
            status='active',
            due_date__lt=today
        ).update(status='overdue')
        
        # Envoyer les SMS de rappel
        overdue_loans = Loan.objects.filter(
            status='overdue',
            reminder_sent=False
        )
        
        for loan in overdue_loans:
            send_sms_reminder(loan)
            loan.reminder_sent = True
            loan.reminder_sent_at = timezone.now()
            loan.save()
        
        return Response({
            'updated': updated,
            'reminders_sent': overdue_loans.count()
        })


# ============================================
# VISIT VIEWSET
# ============================================

class VisitViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les visites (fréquentation)
    
    Enregistrement et consultation de la fréquentation
    """
    
    queryset = Visit.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user_name', 'visit_id']
    filterset_fields = ['user', 'visit_date', 'reason', 'is_subscribed', 'profession']
    ordering_fields = ['visit_date', 'visit_time', 'created_at']
    ordering = ['-visit_date', '-visit_time']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return VisitCreateSerializer
        return VisitSerializer
    
    def perform_create(self, serializer):
        visit = serializer.save()
        log_activity(self.request.user, 'CREATE', 'VISIT', visit.visit_id, serializer.data)
    
    @action(detail=False, methods=['get'])
    def today(self, request):
        """Visites du jour"""
        today = timezone.now().date()
        visits = self.get_queryset().filter(visit_date=today)
        serializer = self.get_serializer(visits, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Statistiques de fréquentation"""
        period = request.query_params.get('period', 'today')
        today = timezone.now().date()
        
        if period == 'today':
            visits = self.get_queryset().filter(visit_date=today)
        elif period == 'week':
            week_ago = today - timedelta(days=7)
            visits = self.get_queryset().filter(visit_date__gte=week_ago)
        elif period == 'month':
            visits = self.get_queryset().filter(
                visit_date__year=today.year,
                visit_date__month=today.month
            )
        elif period == 'year':
            visits = self.get_queryset().filter(visit_date__year=today.year)
        else:
            visits = self.get_queryset()
        
        stats = {
            'total': visits.count(),
            'subscribers': visits.filter(is_subscribed=True).count(),
            'non_subscribers': visits.filter(is_subscribed=False).count(),
            'by_profession': dict(visits.values('profession').annotate(count=Count('id')).values_list('profession', 'count')),
            'by_reason': dict(visits.values('reason').annotate(count=Count('id')).values_list('reason', 'count'))
        }
        
        serializer = VisitStatsSerializer(stats)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def top_visitors(self, request):
        """Top 5 des visiteurs les plus assidus"""
        period = request.query_params.get('period', 'month')
        today = timezone.now().date()
        
        if period == 'month':
            visits = self.get_queryset().filter(
                visit_date__year=today.year,
                visit_date__month=today.month
            )
        elif period == 'year':
            visits = self.get_queryset().filter(visit_date__year=today.year)
        else:
            visits = self.get_queryset()
        
        top = visits.values('user', 'user_name').annotate(
            visit_count=Count('id')
        ).order_by('-visit_count')[:5]
        
        return Response(list(top))


# ============================================
# ARCHIVED BOOKS VIEWSET
# ============================================

class ArchivedBookViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet pour les livres archivés (lecture seule)
    
    Possibilité de restaurer via une action
    """
    
    queryset = ArchivedBook.objects.all()
    serializer_class = ArchivedBookSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'author_last_name', 'inventory_number']
    ordering = ['-archived_at']
    
    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        """Restaurer un livre archivé"""
        archived = self.get_object()
        
        # Récupérer les catégories
        main_category = BookMainCategory.objects.get(name=archived.main_category_name)
        detailed_category = BookDetailedCategory.objects.get(name=archived.detailed_category_name)
        
        # Restaurer le livre
        book = Book.objects.create(
            book_id=archived.original_book_id,
            inventory_number=archived.inventory_number,
            main_category=main_category,
            detailed_category=detailed_category,
            title=archived.title,
            author_first_name=archived.author_first_name,
            author_last_name=archived.author_last_name,
            place_of_publication=archived.place_of_publication,
            publisher=archived.publisher,
            publication_date=archived.publication_date,
            number_of_volumes=archived.number_of_volumes,
            rating=archived.rating,
            observation=archived.observation,
            total_copies=archived.total_copies,
            available_copies=archived.available_copies,
            entry_date=archived.entry_date,
            status='active'
        )
        
        # Supprimer de l'archive
        archived.delete()
        
        log_activity(request.user, 'UPDATE', 'BOOK', book.book_id, {
            'action': 'restore'
        })
        
        return Response(BookSerializer(book).data)


# ============================================
# DASHBOARD & STATISTICS
# ============================================

@action(detail=False, methods=['get'])
def dashboard_stats(request):
    """Statistiques pour le tableau de bord"""
    today = timezone.now().date()
    
    # Livres
    books = Book.objects.filter(status='active')
    total_books = books.count()
    available_books = books.filter(available_copies__gt=0).count()
    books_by_main = dict(books.values('main_category__name').annotate(
        count=Count('id')
    ).values_list('main_category__name', 'count'))
    
    # Emprunts
    loans = Loan.objects.all()
    active_loans = loans.filter(status__in=['active', 'overdue']).count()
    overdue_loans = loans.filter(status='overdue').count()
    total_loans = loans.count()
    
    # Utilisateurs
    users = User.objects.all()
    total_users = users.count()
    subscribed_users = users.filter(is_subscribed=True).count()
    active_users = users.filter(status='active').count()
    
    # Visites
    visits = Visit.objects.all()
    visits_today = visits.filter(visit_date=today).count()
    visits_month = visits.filter(
        visit_date__year=today.year,
        visit_date__month=today.month
    ).count()
    total_visits = visits.count()
    
    stats = {
        'total_books': total_books,
        'available_books': available_books,
        'books_by_main_category': books_by_main,
        'active_loans': active_loans,
        'overdue_loans': overdue_loans,
        'total_loans': total_loans,
        'total_users': total_users,
        'subscribed_users': subscribed_users,
        'active_users': active_users,
        'visits_today': visits_today,
        'visits_this_month': visits_month,
        'total_visits': total_visits
    }
    
    serializer = DashboardStatsSerializer(stats)
    return Response(serializer.data)