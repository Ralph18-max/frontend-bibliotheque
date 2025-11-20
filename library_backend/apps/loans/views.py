from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from datetime import timedelta
from .models import Loan
from .serializers import LoanSerializer, ReturnLoanSerializer, ExtendLoanSerializer

class LoanViewSet(viewsets.ModelViewSet):
    queryset = Loan.objects.select_related('book', 'member').all()
    serializer_class = LoanSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'member', 'book']
    search_fields = ['book__title', 'member__first_name', 'member__last_name']
    ordering_fields = ['borrow_date', 'due_date', 'return_date']
    ordering = ['-borrow_date']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filtrer par statut via query params
        status_filter = self.request.query_params.get('status_filter', None)
        if status_filter == 'active':
            queryset = queryset.filter(status__in=['ACTIVE', 'OVERDUE'])
        elif status_filter == 'overdue':
            queryset = queryset.filter(status='OVERDUE')
        elif status_filter == 'returned':
            queryset = queryset.filter(status='RETURNED')
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Statistiques sur les emprunts"""
        total = self.get_queryset().count()
        active = self.get_queryset().filter(status='ACTIVE').count()
        overdue = self.get_queryset().filter(status='OVERDUE').count()
        returned = self.get_queryset().filter(status='RETURNED').count()
        
        return Response({
            'total': total,
            'active': active,
            'overdue': overdue,
            'returned': returned
        })
    
    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        """Retourner un livre"""
        loan = self.get_object()
        
        if loan.status == 'RETURNED':
            return Response(
                {'error': 'Ce livre a déjà été retourné'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = ReturnLoanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Définir la date de retour
        loan.return_date = serializer.validated_data.get('return_date', timezone.now().date())
        loan.status = 'RETURNED'
        loan.save()
        
        # Incrémenter les copies disponibles
        loan.book.available_copies += 1
        loan.book.save()
        
        return Response(LoanSerializer(loan).data)
    
    @action(detail=True, methods=['post'])
    def extend(self, request, pk=None):
        """Prolonger un emprunt"""
        loan = self.get_object()
        
        if loan.status == 'OVERDUE':
            return Response(
                {'error': 'Impossible de prolonger un emprunt en retard'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if loan.status == 'RETURNED':
            return Response(
                {'error': 'Ce livre a déjà été retourné'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = ExtendLoanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        extension_days = serializer.validated_data['extension_days']
        loan.due_date = loan.due_date + timedelta(days=extension_days)
        loan.save()
        
        return Response(LoanSerializer(loan).data)
    
    @action(detail=False, methods=['get'])
    def overdue_reminders(self, request):
        """Obtenir les emprunts en retard nécessitant un rappel"""
        overdue_loans = self.get_queryset().filter(
            status='OVERDUE',
            reminder_sent=False
        )
        serializer = self.get_serializer(overdue_loans, many=True)
        return Response(serializer.data)

